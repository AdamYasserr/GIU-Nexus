function RecommendationScore({ score }) {
  return (
    <div
      className="
      bg-green-100
      text-green-700
      px-3
      py-1
      rounded-full
      font-bold
      text-sm
      "
    >
      {score}%
    </div>
  );
}

export default RecommendationScore;