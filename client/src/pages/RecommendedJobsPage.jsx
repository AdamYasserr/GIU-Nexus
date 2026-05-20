import { useEffect, useState } from "react";

import RecommendationCard from "../components/RecommendationCard";

import RecommendationSkeleton from "../components/RecommendationSkeleton";

import EmptyRecommendations from "../components/EmptyRecommendations";

function RecommendedJobsPage() {

const [loading,setLoading]=useState(true);

const [jobs,setJobs]=useState([]);

useEffect(()=>{

setTimeout(()=>{

setJobs([

{
_id:1,
title:"Frontend Developer",
company:"Google",
location:"Remote",
score:95
},

{
_id:2,
title:"React Developer",
company:"Microsoft",
location:"Cairo",
score:89
}

])

setLoading(false)

},2000)

},[])


if(loading){

return(
<div className="space-y-4">

<RecommendationSkeleton/>
<RecommendationSkeleton/>
<RecommendationSkeleton/>

</div>
)

}

if(jobs.length===0){

return <EmptyRecommendations/>

}

return(

<div className="p-6">

<h1
className="
text-3xl
font-bold
mb-6
"
>

Recommended Jobs

</h1>

<div className="space-y-4">

{loading ? (

<div className="space-y-4">

<RecommendationSkeleton/>
<RecommendationSkeleton/>
<RecommendationSkeleton/>

</div>

) : jobs.length===0 ? (

<div className="text-center py-20">

<h2>No recommendations available</h2>

<p>Complete your profile first</p>

</div>

) : (

jobs.map(job=>(

<RecommendationCard
key={job.id}
job={job}
/>

))

)}

</div>

</div>

)

}

export default RecommendedJobsPage;