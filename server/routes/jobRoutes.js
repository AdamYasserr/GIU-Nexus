router.get('/recommended', protect, authorize('jobSeeker'), getRecommendedJobs);
