from datetime import datetime, timedelta
from typing import List, Optional, Dict, Any
from uuid import uuid4
from croniter import croniter
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.date import DateTrigger
from apscheduler.triggers.interval import IntervalTrigger
from apscheduler.triggers.cron import CronTrigger
import logging

from app.core.database import get_couch_db
from app.shared.utils import create_metadata, update_metadata, check_user_access
from app.shared.exceptions import NotFoundError, ForbiddenError, ValidationError
from app.modules.planification.schemas import (
    PlanificationCreate, PlanificationUpdate, FrequencePlanification, StatutPlanification
)

logger = logging.getLogger(__name__)


class PlanificationService:
    def __init__(self):
        self.db = get_couch_db()
        self.scheduler = BackgroundScheduler()
        self._init_scheduler()

    def _init_scheduler(self):
        """Initialize the APScheduler and restore existing jobs"""
        if not self.scheduler.running:
            self.scheduler.start()
        
        # Restore active planifications from database
        self._restore_active_jobs()

    def _restore_active_jobs(self):
        """Restore active jobs from database when service starts"""
        try:
            view_name = "planifications"
            
            if view_name not in self.db:
                self._create_planifications_view()

            for row in self.db.view(f"{view_name}/active"):
                planification = row.value
                if planification.get("statut") == StatutPlanification.ACTIF:
                    self._schedule_job(planification)
        except Exception as e:
            logger.error(f"Error restoring active jobs: {e}")

    def _create_planifications_view(self):
        """Create CouchDB views for planifications"""
        view_name = "planifications"
        map_function_all = """
        function(doc) {
            if (doc.type === 'planification') {
                emit(doc.date_creation, doc);
            }
        }
        """
        map_function_active = """
        function(doc) {
            if (doc.type === 'planification' && doc.statut === 'Actif') {
                emit(doc.prochaine_execution, doc);
            }
        }
        """
        
        self.db[f"_design/{view_name}"] = {
            "views": {
                "by_date": {"map": map_function_all},
                "active": {"map": map_function_active}
            }
        }

    def create_planification(self, planification_data: PlanificationCreate, user_id: str) -> Dict[str, Any]:
        """Create a new planification"""
        # Validate CRON expression if needed
        if planification_data.frequence == FrequencePlanification.CRON:
            if not planification_data.cron_expression:
                raise ValidationError("Expression CRON requise pour la fréquence CRON")
            
            try:
                croniter(planification_data.cron_expression)
            except Exception:
                raise ValidationError("Expression CRON invalide")

        planification_id = str(uuid4())
        metadata = create_metadata(user_id)
        
        # Calculate next execution
        prochaine_execution = self._calculate_next_execution(
            planification_data.date_heure_debut,
            planification_data.frequence,
            planification_data.cron_expression
        )
        
        planification_doc = {
            "_id": planification_id,
            "type": "planification",
            "nom": planification_data.nom,
            "agent_operationnel_id": planification_data.agent_operationnel_id,
            "date_heure_debut": planification_data.date_heure_debut.isoformat(),
            "frequence": planification_data.frequence,
            "statut": planification_data.statut,
            "cron_expression": planification_data.cron_expression,
            "derniere_execution": None,
            "prochaine_execution": prochaine_execution.isoformat() if prochaine_execution else None,
            **metadata
        }
        
        self.db[planification_id] = planification_doc
        
        # Schedule the job if active
        if planification_data.statut == StatutPlanification.ACTIF:
            self._schedule_job(planification_doc)
        
        return planification_doc

    def get_planification(self, planification_id: str, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        """Get a specific planification"""
        try:
            planification = self.db[planification_id]
            if planification.get("type") != "planification":
                raise NotFoundError("Planification non trouvée")
            
            if not check_user_access(planification, user_id, user_role):
                raise ForbiddenError("Accès refusé à cette planification")
            
            return planification
        except KeyError:
            raise NotFoundError("Planification non trouvée")

    def get_all_planifications(self, user_id: str, user_role: str = "user", skip: int = 0, limit: int = 100) -> List[Dict[str, Any]]:
        """Get all planifications for a user"""
        view_name = "planifications"
        
        if view_name not in self.db:
            self._create_planifications_view()

        results = []
        for row in self.db.view(f"{view_name}/by_date", descending=True, skip=skip, limit=limit):
            planification = row.value
            if check_user_access(planification, user_id, user_role):
                results.append(planification)
        
        return results

    def update_planification(self, planification_id: str, planification_data: PlanificationUpdate, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        """Update a planification"""
        planification = self.get_planification(planification_id, user_id, user_role)
        
        # Validate CRON expression if being updated
        if planification_data.frequence == FrequencePlanification.CRON:
            if not planification_data.cron_expression:
                raise ValidationError("Expression CRON requise pour la fréquence CRON")
            
            try:
                croniter(planification_data.cron_expression)
            except Exception:
                raise ValidationError("Expression CRON invalide")

        # Remove existing job
        self._unschedule_job(planification_id)
        
        # Update fields
        update_data = planification_data.dict(exclude_unset=True)
        for field, value in update_data.items():
            if field == "date_heure_debut" and value:
                planification[field] = value.isoformat()
            else:
                planification[field] = value
        
        # Recalculate next execution if relevant fields changed
        if any(field in update_data for field in ["date_heure_debut", "frequence", "cron_expression", "statut"]):
            date_debut = datetime.fromisoformat(planification["date_heure_debut"])
            prochaine_execution = self._calculate_next_execution(
                date_debut,
                planification["frequence"],
                planification.get("cron_expression")
            )
            planification["prochaine_execution"] = prochaine_execution.isoformat() if prochaine_execution else None
        
        # Update metadata
        planification.update(update_metadata(planification, user_id))
        
        self.db[planification_id] = planification
        
        # Reschedule if active
        if planification.get("statut") == StatutPlanification.ACTIF:
            self._schedule_job(planification)
        
        return planification

    def delete_planification(self, planification_id: str, user_id: str, user_role: str = "user"):
        """Delete a planification"""
        planification = self.get_planification(planification_id, user_id, user_role)
        
        # Remove scheduled job
        self._unschedule_job(planification_id)
        
        # Delete from database
        del self.db[planification_id]
        return True

    def execute_planification_manually(self, planification_id: str, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        """Manually execute a planification"""
        planification = self.get_planification(planification_id, user_id, user_role)
        return self._execute_planification_job(planification_id)

    def get_execution_history(self, planification_id: str, user_id: str, user_role: str = "user", limit: int = 50) -> List[Dict[str, Any]]:
        """Get execution history for a planification"""
        # Verify access to planification
        self.get_planification(planification_id, user_id, user_role)
        
        view_name = "executions"
        
        if view_name not in self.db:
            map_function = """
            function(doc) {
                if (doc.type === 'execution' && doc.planification_id) {
                    emit([doc.planification_id, doc.date_execution], doc);
                }
            }
            """
            self.db[f"_design/{view_name}"] = {
                "views": {
                    "by_planification": {"map": map_function}
                }
            }

        results = []
        for row in self.db.view(f"{view_name}/by_planification", 
                               startkey=[planification_id, {}], 
                               endkey=[planification_id], 
                               descending=True, 
                               limit=limit):
            results.append(row.value)
        
        return results

    def _calculate_next_execution(self, date_debut: datetime, frequence: str, cron_expression: Optional[str] = None) -> Optional[datetime]:
        """Calculate the next execution time based on frequency"""
        now = datetime.utcnow()
        
        if frequence == FrequencePlanification.UNE_SEULE_FOIS:
            return date_debut if date_debut > now else None
        
        elif frequence == FrequencePlanification.QUOTIDIEN:
            next_exec = date_debut
            while next_exec <= now:
                next_exec += timedelta(days=1)
            return next_exec
        
        elif frequence == FrequencePlanification.HEBDOMADAIRE:
            next_exec = date_debut
            while next_exec <= now:
                next_exec += timedelta(weeks=1)
            return next_exec
        
        elif frequence == FrequencePlanification.MENSUEL:
            next_exec = date_debut
            while next_exec <= now:
                # Add approximately one month
                if next_exec.month == 12:
                    next_exec = next_exec.replace(year=next_exec.year + 1, month=1)
                else:
                    next_exec = next_exec.replace(month=next_exec.month + 1)
            return next_exec
        
        elif frequence == FrequencePlanification.CRON and cron_expression:
            try:
                cron = croniter(cron_expression, now)
                return cron.get_next(datetime)
            except Exception:
                return None
        
        return None

    def _schedule_job(self, planification: Dict[str, Any]):
        """Schedule a job with APScheduler"""
        planification_id = planification["_id"]
        frequence = planification["frequence"]
        date_debut = datetime.fromisoformat(planification["date_heure_debut"])
        
        try:
            if frequence == FrequencePlanification.UNE_SEULE_FOIS:
                trigger = DateTrigger(run_date=date_debut)
            
            elif frequence == FrequencePlanification.QUOTIDIEN:
                trigger = IntervalTrigger(days=1, start_date=date_debut)
            
            elif frequence == FrequencePlanification.HEBDOMADAIRE:
                trigger = IntervalTrigger(weeks=1, start_date=date_debut)
            
            elif frequence == FrequencePlanification.MENSUEL:
                # Use cron trigger for monthly (more reliable than interval)
                trigger = CronTrigger(
                    day=date_debut.day,
                    hour=date_debut.hour,
                    minute=date_debut.minute,
                    second=date_debut.second
                )
            
            elif frequence == FrequencePlanification.CRON:
                cron_expr = planification.get("cron_expression")
                if cron_expr:
                    trigger = CronTrigger.from_crontab(cron_expr)
                else:
                    logger.error(f"No CRON expression for planification {planification_id}")
                    return
            
            else:
                logger.error(f"Unknown frequency: {frequence}")
                return
            
            self.scheduler.add_job(
                func=self._execute_planification_job,
                trigger=trigger,
                args=[planification_id],
                id=planification_id,
                name=f"Planification: {planification['nom']}",
                replace_existing=True
            )
            
            logger.info(f"Scheduled job for planification {planification_id}")
            
        except Exception as e:
            logger.error(f"Error scheduling job for planification {planification_id}: {e}")

    def _unschedule_job(self, planification_id: str):
        """Remove a job from APScheduler"""
        try:
            if self.scheduler.get_job(planification_id):
                self.scheduler.remove_job(planification_id)
                logger.info(f"Removed job for planification {planification_id}")
        except Exception as e:
            logger.error(f"Error removing job for planification {planification_id}: {e}")

    def _execute_planification_job(self, planification_id: str) -> Dict[str, Any]:
        """Execute a planification job"""
        execution_start = datetime.utcnow()
        execution_id = str(uuid4())
        
        try:
            # Get planification
            planification = self.db[planification_id]
            
            # Import here to avoid circular imports
            from app.modules.agent_operationnel.services import AgentOperationnelService
            
            agent_service = AgentOperationnelService()
            
            # Execute the agent
            result = agent_service.execute_agent(
                planification["agent_operationnel_id"],
                f"Exécution planifiée: {planification['nom']}",
                planification["createur"],  # Execute as creator
                "user"
            )
            
            execution_end = datetime.utcnow()
            duration = (execution_end - execution_start).total_seconds()
            
            # Update planification
            planification["derniere_execution"] = execution_start.isoformat()
            prochaine_execution = self._calculate_next_execution(
                datetime.fromisoformat(planification["date_heure_debut"]),
                planification["frequence"],
                planification.get("cron_expression")
            )
            planification["prochaine_execution"] = prochaine_execution.isoformat() if prochaine_execution else None
            
            # If one-time execution, deactivate
            if planification["frequence"] == FrequencePlanification.UNE_SEULE_FOIS:
                planification["statut"] = StatutPlanification.INACTIF
            
            self.db[planification_id] = planification
            
            # Save execution history
            execution_doc = {
                "_id": execution_id,
                "type": "execution",
                "planification_id": planification_id,
                "date_execution": execution_start.isoformat(),
                "statut": "success",
                "message": "Exécution réussie",
                "resultat": result,
                "duree_execution": duration
            }
            
            self.db[execution_id] = execution_doc
            
            logger.info(f"Successfully executed planification {planification_id}")
            return result
            
        except Exception as e:
            execution_end = datetime.utcnow()
            duration = (execution_end - execution_start).total_seconds()
            
            # Save error execution history
            execution_doc = {
                "_id": execution_id,
                "type": "execution",
                "planification_id": planification_id,
                "date_execution": execution_start.isoformat(),
                "statut": "error",
                "message": str(e),
                "resultat": None,
                "duree_execution": duration
            }
            
            self.db[execution_id] = execution_doc
            
            logger.error(f"Error executing planification {planification_id}: {e}")
            return {"error": str(e)}

    def get_scheduler_status(self) -> Dict[str, Any]:
        """Get scheduler status and job information"""
        jobs = []
        for job in self.scheduler.get_jobs():
            jobs.append({
                "id": job.id,
                "name": job.name,
                "next_run": job.next_run_time.isoformat() if job.next_run_time else None,
                "trigger": str(job.trigger)
            })
        
        return {
            "running": self.scheduler.running,
            "jobs_count": len(jobs),
            "jobs": jobs
        }