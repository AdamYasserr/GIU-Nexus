function RecommendationCard({ job }) {
  return (

    <div className="p-6 rounded-xl border shadow-sm hover:shadow-lg">

      <div className="flex justify-between items-start">

        <div>
          <h3 className="text-xl font-bold">
            {job.title}
          </h3>

          <p>{job.company}</p>

          <p>{job.location}</p>
        </div>

        <span className="bg-green-100 text-green-700 px-3 py-2 rounded-full font-bold">
          {job.score}% Match
        </span>

      </div>

    </div>

  )
}

export default RecommendationCard