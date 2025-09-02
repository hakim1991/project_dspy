from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.jobstores.memory import MemoryJobStore
from apscheduler.executors.asyncio import AsyncIOExecutor
from datetime import datetime
import asyncio

class SchedulerManager:
    def __init__(self):
        jobstores = {
            'default': MemoryJobStore()
        }
        executors = {
            'default': AsyncIOExecutor()
        }
        job_defaults = {
            'coalesce': False,
            'max_instances': 3
        }
        self.scheduler = AsyncIOScheduler(
            jobstores=jobstores,
            executors=executors,
            job_defaults=job_defaults
        )
        
    def start(self):
        if not self.scheduler.running:
            self.scheduler.start()
            
    def shutdown(self):
        if self.scheduler.running:
            self.scheduler.shutdown()
            
    def add_job(self, func, trigger, **kwargs):
        return self.scheduler.add_job(func, trigger, **kwargs)
        
    def remove_job(self, job_id):
        self.scheduler.remove_job(job_id)
        
    def get_job(self, job_id):
        return self.scheduler.get_job(job_id)
        
    def get_jobs(self):
        return self.scheduler.get_jobs()

scheduler_manager = SchedulerManager()