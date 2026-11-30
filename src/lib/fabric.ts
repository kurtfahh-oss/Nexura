// Clean re-export of the fabric v5 namespace.
// @types/fabric exports `export import fabric = require('./fabric-impl')`,
// so `import { fabric } from 'fabric'` gives both value and types.
export { fabric } from 'fabric';
