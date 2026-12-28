import assert from 'node:assert/strict';
import test from 'node:test';

import { readApiReport } from './update-docs-search-index.mjs';

const report = `
// @public
export class ZdThing<T> {
    // (undocumented)
    readonly color: InputSignalWithTransform<ZdColor | undefined, ZdColor | undefined>;
    // (undocumented)
    readonly filter: InputSignal<(item: T, index: number) => boolean>;
    // (undocumented)
    readonly internal: Signal<string>;
    // (undocumented)
    readonly pick: InputSignalWithTransform<Map<string, T>, unknown>;
    // (undocumented)
    static ɵdir: i0.ɵɵDirectiveDeclaration<ZdThing<any>, "[zdThing]", never, {
        "color": {
            "alias": "zdColor";
            "required": false;
            "isSignal": true;
        };
        "filter": {
            "alias": "filter";
            "required": false;
            "isSignal": true;
        };
        "pick": {
            "alias": "pick";
            "required": true;
            "isSignal": true;
        };
    }, {}, never, never, true, never>;
}

// @public
export class ZdThingRef {
    readonly open: InputSignal<boolean>;
}
`;

test('reads inputs by their public name with the type people read', () => {
  assert.deepEqual(readApiReport(report), [
    [
      'ZdThing',
      [
        ['zdColor', 'ZdColor'],
        ['filter', '(item: T, index: number) => boolean'],
        ['pick', 'Map<string, T>'],
      ],
    ],
  ]);
});
