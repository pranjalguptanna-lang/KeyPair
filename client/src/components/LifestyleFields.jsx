import { CURATED_TAGS, LIFESTYLE_OPTIONS } from '../lib/constants.js';

const FIELD_LABELS = {
  sleepSchedule: 'Sleep Schedule',
  smoking: 'Smoking',
  drinking: 'Drinking',
  diet: 'Diet',
  cleanliness: 'Cleanliness',
  workMode: 'Work Mode',
  guests: 'Guests Policy',
  pets: 'Pets',
};

export default function LifestyleFields({ value, onChange }) {
  const updateField = (key, fieldValue) => {
    onChange({ ...value, [key]: fieldValue });
  };

  const toggleTag = (tag) => {
    const current = value.tags || [];
    if (current.includes(tag)) {
      updateField(
        'tags',
        current.filter((t) => t !== tag)
      );
    } else if (current.length < 12) {
      updateField('tags', [...current, tag]);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Object.entries(LIFESTYLE_OPTIONS).map(([key, options]) => (
          <label key={key} className="block">
            <span className="text-xs font-medium text-slate-700">{FIELD_LABELS[key]}</span>
            <select
              value={value[key] || options[0].value}
              onChange={(e) => updateField(key, e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              {options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>

      <div>
        <span className="text-xs font-medium text-slate-700">
          Lifestyle Tags ({(value.tags || []).length}/12)
        </span>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {CURATED_TAGS.map((tag) => {
            const active = (value.tags || []).includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`rounded-full border px-3 py-1 text-xs font-bold transition ${
                  active
                    ? 'border-[#111111] bg-[#111111] text-white'
                    : 'border-[#111111]/12 bg-white text-[#111111]/70 hover:bg-[#FFE066]'
                }`}
              >
                #{tag}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
