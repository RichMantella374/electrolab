import Icon from './Icon';
import type { IconName } from './Icon';

type Option<T> = { value: T; label: string; icon: IconName };

export default function SegmentedControl<T extends string>({ name, label, value, options, onChange }: {
  name: string;
  label: string;
  value: T;
  options: readonly [Option<T>, Option<T>];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="plane-style">
      <legend>{label}</legend>
      <div className="plane-style-options" data-second={value === options[1].value}>
        {options.map(option => (
          <label key={option.value}>
            <input type="radio" name={name} value={option.value} checked={value === option.value}
              onChange={() => onChange(option.value)} />
            <span><Icon name={option.icon} />{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
