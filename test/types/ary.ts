import { ary } from '../..';

const render = ary(function (this: { prefix: string }, name: string, upper?: boolean) {
  return this.prefix + (upper ? name.toUpperCase() : name);
}, 1);
const output: string = render.call({ prefix: 'Hi ' }, 'Ada');

// @ts-expect-error The required receiver is preserved.
render('Ada');
// @ts-expect-error The cap would discard a required argument.
ary((name: string) => name, 0);
// @ts-expect-error The cap must be explicit.
ary((...values: string[]) => values);

declare const dynamic: number;
declare const either: 1 | 2;
declare const eitherSideOfLimit: 4294967295 | 4294967296;
const values: string[] = ary((...args: string[]) => args, dynamic)('one', 'two');
const sum: number = ary((first: number, ...rest: number[]) => first + rest.length, either)(1, 2);
const maximum: string = ary((value: string) => value, 4294967295)('one');
const zero: string[] = ary((...args: string[]) => args, 0)();
const smaller: string = ary((value: string) => value, 999999999)('one');

// @ts-expect-error Negative caps do not leave room for a required input.
ary((value: string) => value, -1);
// @ts-expect-error Fractional caps are invalid even for a zero-argument callback.
ary(() => 1, 1.5);
// @ts-expect-error Caps larger than uint32 must be rejected.
ary((value: string) => value, 4294967296);
// @ts-expect-error A known union alternative cannot exceed the maximum.
ary(() => 1, eitherSideOfLimit);

// @ts-expect-error An unknown cap may discard a required argument.
ary((first: number) => first, dynamic);
// @ts-expect-error Every possible cap must preserve required arguments.
ary((first: number, second: number) => first + second, either);

void [output, values, sum, maximum, zero, smaller];
