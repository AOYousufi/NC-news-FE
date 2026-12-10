function SortControls({ sortBy, order, onChange }) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <label className="label">
        Sort by
        <select
          value={sortBy}
          onChange={(event) => onChange("sort_by", event.target.value)}
          className="field mt-1 w-auto py-2 pr-8 text-sm"
        >
          <option value="created_at">Date</option>
          <option value="votes">Votes</option>
          <option value="comment_count">Comments</option>
        </select>
      </label>

      <label className="label">
        Order
        <select
          value={order}
          onChange={(event) => onChange("order", event.target.value)}
          className="field mt-1 w-auto py-2 pr-8 text-sm"
        >
          <option value="desc">Descending</option>
          <option value="asc">Ascending</option>
        </select>
      </label>
    </div>
  );
}

export default SortControls;
