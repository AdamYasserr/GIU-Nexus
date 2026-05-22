const AdminTable = ({ columns, data, keyExtractor, emptyMessage = "No records found" }) => {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full divide-y divide-[#E2E8F0]">
          <thead className="bg-[#F8FAFC]">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-wide text-[#475569] ${column.headerClassName || ""}`}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] bg-white">
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center text-sm font-medium text-[#475569]">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr key={keyExtractor(row)} className="transition hover:bg-[#F8FAFC]">
                  {columns.map((column) => (
                    <td key={column.key} className={`px-6 py-4 align-middle text-sm text-[#475569] ${column.className || ""}`}>
                      {column.render ? column.render(row) : row[column.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-[#E2E8F0] md:hidden">
        {data.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm font-medium text-[#475569]">{emptyMessage}</div>
        ) : (
          data.map((row) => (
            <div key={keyExtractor(row)} className="space-y-4 p-5">
              {columns.map((column) => (
                <div key={column.key} className="flex flex-col gap-1">
                  <span className="text-xs font-bold uppercase tracking-wide text-[#475569]">{column.label}</span>
                  <div className="text-sm text-[#0F172A]">
                    {column.render ? column.render(row) : row[column.key]}
                  </div>
                </div>
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminTable;
