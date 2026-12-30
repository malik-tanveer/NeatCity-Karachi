import { COUNTRY_CODES } from '../lib/domain';

export function splitPhoneNumber(raw: string): { countryCode: string; localNumber: string } {
  const value = (raw || '').trim();
  if (!value) return { countryCode: '+92', localNumber: '' };
  const sorted = [...COUNTRY_CODES].sort((a, b) => b.code.length - a.code.length);
  for (const entry of sorted) {
    if (value.startsWith(entry.code)) {
      return { countryCode: entry.code, localNumber: value.slice(entry.code.length).trim() };
    }
  }
  return { countryCode: '+92', localNumber: value };
}

export function PhoneInputWithCountry({
  id,
  value,
  onChange,
  required = false,
  disabled = false,
}: {
  id?: string;
  value: string;
  onChange: (combined: string) => void;
  required?: boolean;
  disabled?: boolean;
}) {
  const { countryCode, localNumber } = splitPhoneNumber(value);
  const selected = COUNTRY_CODES.find((c) => c.code === countryCode) || COUNTRY_CODES[0];

  const handleCodeChange = (nextCode: string) => {
    onChange(localNumber ? `${nextCode} ${localNumber}` : nextCode);
  };

  const handleNumberChange = (nextNum: string) => {
    const cleaned = nextNum.replace(/[^\d\s-]/g, '');
    onChange(cleaned ? `${countryCode} ${cleaned}` : '');
  };

  return (
    <div className="flex gap-2">
      <select
        aria-label="Country calling code"
        value={countryCode}
        onChange={(e) => handleCodeChange(e.target.value)}
        disabled={disabled}
        className="nc-input w-[112px] shrink-0 px-2.5 text-xs font-semibold"
      >
        {COUNTRY_CODES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.iso} {c.code}
          </option>
        ))}
      </select>
      <input
        id={id}
        type="tel"
        required={required}
        disabled={disabled}
        value={localNumber}
        onChange={(e) => handleNumberChange(e.target.value)}
        placeholder={selected.placeholder}
        className="nc-input flex-1"
      />
    </div>
  );
}
