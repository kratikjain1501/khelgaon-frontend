import {
  forwardRef,
  useEffect,
  useId,
  useState,
  type ChangeEvent,
  type ComponentProps,
  type FocusEvent,
} from 'react';
import { Input } from '@/components/ui/input';
import { BLOOD_GROUP_OPTIONS } from '@/lib/constants/blood-groups';
import { cn } from '@/lib/utils';

const OTHER_VALUE = '__other__';

const selectClassName =
  'flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60';

type BloodGroupInputProps = Omit<ComponentProps<typeof Input>, 'type' | 'list'> & {
  datalistId?: string;
};

function isPresetBloodGroup(value: string) {
  return (BLOOD_GROUP_OPTIONS as readonly string[]).includes(value);
}

export const BloodGroupInput = forwardRef<HTMLInputElement, BloodGroupInputProps>(
  function BloodGroupInput(
    {
      className,
      disabled,
      id,
      name,
      onChange,
      onBlur,
      value,
      datalistId: _datalistId,
      ...rest
    },
    ref,
  ) {
    const selectId = useId();
    const fallbackId = useId();
    const customId = id ?? fallbackId;

    const [localValue, setLocalValue] = useState(() =>
      typeof value === 'string' ? value : '',
    );

    useEffect(() => {
      if (typeof value === 'string') {
        setLocalValue(value);
      }
    }, [value]);

    const stringValue = localValue;
    const presetValue = isPresetBloodGroup(stringValue) ? stringValue : '';
    const [mode, setMode] = useState<'preset' | 'custom'>(() =>
      stringValue && !presetValue ? 'custom' : 'preset',
    );

    useEffect(() => {
      if (!stringValue) {
        setMode('preset');
        return;
      }

      if (isPresetBloodGroup(stringValue)) {
        setMode('preset');
      } else {
        setMode('custom');
      }
    }, [stringValue]);

    const emitChange = (nextValue: string) => {
      setLocalValue(nextValue);
      onChange?.({
        target: { name: name ?? '', value: nextValue },
        type: 'change',
      } as ChangeEvent<HTMLInputElement>);
    };

    const selectCurrentValue =
      mode === 'custom' ? OTHER_VALUE : presetValue || '';

    return (
      <div className="space-y-2">
        <select
          id={selectId}
          className={selectClassName}
          disabled={disabled}
          value={selectCurrentValue}
          onChange={(event) => {
            const selected = event.target.value;

            if (selected === OTHER_VALUE) {
              setMode('custom');
              if (presetValue) {
                emitChange('');
              }
              return;
            }

            setMode('preset');
            emitChange(selected);
          }}
          onBlur={(event) => {
            onBlur?.(event as FocusEvent<HTMLInputElement>);
          }}
        >
          <option value="">Select blood group</option>
          {BLOOD_GROUP_OPTIONS.map((bloodGroup) => (
            <option key={bloodGroup} value={bloodGroup}>
              {bloodGroup}
            </option>
          ))}
          <option value={OTHER_VALUE}>Other (type below)</option>
        </select>

        {mode === 'custom' ? (
          <Input
            ref={ref}
            id={customId}
            name={name}
            disabled={disabled}
            className={cn(className)}
            value={stringValue}
            onChange={(event) => {
              setLocalValue(event.target.value);
              onChange?.(event);
            }}
            onBlur={onBlur}
            placeholder="Enter blood group"
            maxLength={10}
            {...rest}
          />
        ) : (
          <input
            ref={ref}
            type="hidden"
            name={name}
            value={presetValue}
            readOnly
            onChange={onChange}
            onBlur={onBlur}
          />
        )}
      </div>
    );
  },
);