import { Transform } from 'class-transformer';

export const Default = (defaultValue) =>
  Transform(({ value }) => value || defaultValue, { toClassOnly: true });
