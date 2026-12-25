import type { ComponentProps } from 'react';
import { Input } from '@/components/ui/input';
import { BLOOD_GROUP_OPTIONS } from '@/lib/constants/blood-groups';

type BloodGroupInputProps = ComponentProps<typeof Input> & {
  datalistId?: string;
};

export function BloodGroupInput({
  datalistId = 'blood-group-options',
  ...props
}: BloodGroupInputProps) {
  return (
    <>
      <Input list={datalistId} {...props} />
      <datalist id={datalistId}>
        {BLOOD_GROUP_OPTIONS.map((bloodGroup) => (
          <option key={bloodGroup} value={bloodGroup} />
        ))}
      </datalist>
    </>
  );
}