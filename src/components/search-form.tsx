export function SearchForm({ defaultValue = "", onlyWithHours = false }: { defaultValue?: string; onlyWithHours?: boolean }) {
  return (
    <form action="/search" method="get" className="flex flex-col gap-2" role="search">
      <div className="flex flex-col gap-2 sm:flex-row">
      <label htmlFor="postcode" className="sr-only">
        UK postcode
      </label>
      <input
        id="postcode"
        name="postcode"
        defaultValue={defaultValue}
        placeholder="Enter a postcode, e.g. M1 1AE"
        autoComplete="postal-code"
        className="min-w-0 flex-1 rounded-md border border-slate-300 px-4 py-3 text-base shadow-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/30"
        required
      />
      <button
        type="submit"
        className="rounded-md bg-brand-600 px-6 py-3 font-medium text-white hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-600/50"
      >
        Find pharmacies
      </button>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="hours" value="1" defaultChecked={onlyWithHours} className="h-4 w-4 accent-brand-600" />
        Only pharmacies with opening hours
      </label>
    </form>
  );
}
