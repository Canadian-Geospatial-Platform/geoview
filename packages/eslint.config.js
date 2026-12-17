import { fileURLToPath } from 'node:url';
import js from '@eslint/js';
import tseslint from '@typescript-eslint/eslint-plugin';
import tsparser from '@typescript-eslint/parser';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import prettier from 'eslint-plugin-prettier';
import importPlugin from 'eslint-plugin-import';

const RESTRICTED_IMPORT_PATTERNS = ['@material-ui/*/*/*', '!@material-ui/core/test-utils/*'];

// Aggregate indexes ("barrels") that geoview-core source must not import: they re-export modules that import back into them (runtime cycles)
const BARREL_IMPORT_MESSAGE =
  'Import from the module that defines the symbol (e.g. @/ui/button/button, @/ui/icons, @/ui/layout, @/ui/mui-reexports/mui-reexports), not from a barrel. Barrels are public entry points only. See docs/development/conventions/best-practices.md §7.';
const RESTRICTED_BARREL_PATHS = ['@/ui', '@/app', '@/api', '@/geo', '@/core/components', '@/core/stores', '.', '..'].map((name) => ({
  name,
  message: BARREL_IMPORT_MESSAGE,
}));

// Plugins keep the public entries (geoview-core, geoview-core/ui) but import everything else from defining modules
const PLUGIN_BARREL_IMPORT_MESSAGE =
  'Import from the module that defines the symbol (e.g. geoview-core/core/utils/logger, ./components/legend-item), not from a folder index. Only geoview-core and geoview-core/ui are public entry points. See docs/development/conventions/best-practices.md §7.';
const RESTRICTED_PLUGIN_BARREL_PATHS = [
  'geoview-core/app',
  'geoview-core/api',
  'geoview-core/geo',
  'geoview-core/core/components',
  'geoview-core/core/stores',
  '.',
  '..',
].map((name) => ({ name, message: PLUGIN_BARREL_IMPORT_MESSAGE }));

const FONT_SIZE_MESSAGE =
  'Use a Typography variant or theme.typography.<variant>.fontSize, not a literal size. Icons use small/medium/large/inherit. See docs/development/conventions/styling-best-practices.md#typography.';
const FONT_WEIGHT_MESSAGE =
  'Use theme.typography.fontWeightLight/Regular/Medium/Bold, not a literal font weight. See docs/development/conventions/styling-best-practices.md#typography.';
const FONT_SIZE_PROPERTY = 'Property:matches([key.name="fontSize"], [key.value="fontSize"])';
const FONT_WEIGHT_PROPERTY = 'Property:matches([key.name="fontWeight"], [key.value="fontWeight"])';
const PACKAGES_ROOT = fileURLToPath(new URL('.', import.meta.url));
const LITERAL_SIZE = ':matches(Literal[value=/[0-9](px|rem|em|%)/i], Literal[raw=/^[0-9.]/])';
const LITERAL_WEIGHT =
  ':matches(Literal[value=/^(?:[+-]?(?:[0-9]+(?:\\.[0-9]+)?|\\.[0-9]+)|bold|bolder|lighter|normal|semibold)$/i], Literal[raw=/^[+-]?(?:[0-9]+(?:\\.[0-9]*)?|\\.[0-9]+)/])';
const FONT_SIZE_ROOT = `:matches(${FONT_SIZE_PROPERTY}, JSXAttribute[name.name="fontSize"])`;
const FONT_WEIGHT_ASSIGNMENT = 'AssignmentExpression[operator="="][left.property.name="fontWeight"]';
const FONT_WEIGHT_ROOT = `:matches(${FONT_WEIGHT_PROPERTY}, JSXAttribute[name.name="fontWeight"], ${FONT_WEIGHT_ASSIGNMENT})`;
const SIZE_VALUE_CONTAINERS =
  'ObjectExpression, Property, ArrayExpression, ConditionalExpression, LogicalExpression, UnaryExpression, JSXExpressionContainer, TSAsExpression, TSSatisfiesExpression, TSNonNullExpression';

// Follow only value-producing containers, never helper arguments, lookup keys or condition tests.
const sizeValueSelector = (value) =>
  `${FONT_SIZE_ROOT} ${value}:not(${FONT_SIZE_ROOT} :not(${SIZE_VALUE_CONTAINERS}) *):not(Property > *.key):not(ConditionalExpression > *.test):not(${FONT_SIZE_ROOT} ConditionalExpression > *.test *)`;
const fontWeightValueSelector = (value) =>
  `${FONT_WEIGHT_ROOT} ${value}:not(${FONT_WEIGHT_ROOT} :not(${SIZE_VALUE_CONTAINERS}) *):not(Property > *.key):not(ConditionalExpression > *.test):not(${FONT_WEIGHT_ROOT} ConditionalExpression > *.test *)`;

const TYPOGRAPHY_RESTRICTIONS = [
  {
    selector: sizeValueSelector(LITERAL_SIZE),
    message: FONT_SIZE_MESSAGE,
  },
  {
    selector: `${sizeValueSelector('TemplateLiteral[expressions.length=0]')} > TemplateElement[value.raw=/[0-9](px|rem|em|%)/i], TaggedTemplateExpression > TemplateLiteral > TemplateElement[value.raw=/font-size\\s*:\\s*[+-]?([0-9]*[.])?[0-9]+(px|rem|em|%)/i]`,
    message: FONT_SIZE_MESSAGE,
  },
  {
    selector: fontWeightValueSelector(LITERAL_WEIGHT),
    message: FONT_WEIGHT_MESSAGE,
  },
  {
    selector:
      'TaggedTemplateExpression > TemplateLiteral > TemplateElement[value.raw=/font-weight\\s*:\\s*(?:[+-]?[0-9]+(?:\\.[0-9]+)?|bold|bolder|lighter|normal|semibold)/i]',
    message: FONT_WEIGHT_MESSAGE,
  },
  {
    selector:
      'MemberExpression:matches([property.name="geoViewFontSize"], [property.value="geoViewFontSize"]), ObjectPattern > Property:matches([key.name="geoViewFontSize"], [key.value="geoViewFontSize"])',
    message: 'palette.geoViewFontSize is deprecated. Read theme.typography.<variant>.fontSize instead.',
  },
  {
    selector: 'MemberExpression[property.value=/^[0-9]+([.][0-9]+)?x$/], ObjectPattern > Property[key.value=/^[0-9]+([.][0-9]+)?x$/]',
    message: 'Generated font-size multiplier keys are deprecated. Read theme.typography.<variant>.fontSize instead.',
  },
  {
    selector:
      'MemberExpression:matches([object.property.name="typography"], [object.property.value="typography"]):matches([property.name="control"], [property.value="control"])',
    message: 'The control typography variant is deprecated. Use a standard typography variant such as body2 or caption.',
  },
  {
    selector:
      'JSXAttribute[name.name="variant"] Literal[value="control"], Property:matches([key.name="variant"], [key.value="variant"], [key.name="typography"], [key.value="typography"]) > Literal[value="control"]',
    message: 'The control typography variant is deprecated. Use a standard typography variant such as body2 or caption.',
  },
  {
    selector:
      'VariableDeclarator:matches([init.property.name="typography"], [init.property.value="typography"]) > ObjectPattern > Property:matches([key.name="control"], [key.value="control"])',
    message: 'The control typography variant is deprecated. Use a standard typography variant such as body2 or caption.',
  },
  {
    selector:
      'Property:matches([key.name="typography"], [key.value="typography"]) > ObjectPattern > Property:matches([key.name="control"], [key.value="control"])',
    message: 'The control typography variant is deprecated. Use a standard typography variant such as body2 or caption.',
  },
];

const SPACING_MESSAGE =
  'Use theme.spacing(), not a literal spacing value. Plain numbers are allowed only in inline JSX sx props. See docs/development/conventions/styling-best-practices.md §5.';
const SPACING_KEY =
  '/^(?:(?:margin|padding)(?:Top|Right|Bottom|Left|X|Y|Block|BlockStart|BlockEnd|Inline|InlineStart|InlineEnd)?|gap|rowGap|columnGap|[mp][trblxyse]?)$/';
const SPACING_PROPERTY = `Property:matches([key.name=${SPACING_KEY}], [key.value=${SPACING_KEY}])`;

const SPACING_RESTRICTIONS = [
  {
    // Strings bypass the theme everywhere: '16px', '1rem', '10%', '0', '0 auto'
    selector: `${SPACING_PROPERTY} > Literal[value=/(^|\\s)[+-]?[0-9.]+(px|rem|em|vh|vw|%)?(\\s|$)/i]`,
    message: SPACING_MESSAGE,
  },
  {
    // Numbers mean pixels outside sx; inline sx scales them through the theme. Popper modifier options are not CSS.
    selector: `${SPACING_PROPERTY} > :matches(Literal[raw=/^[0-9.]/], UnaryExpression[argument.raw=/^[0-9.]/]):not(JSXAttribute[name.name="sx"] *):not(JSXAttribute[name.name="modifiers"] *)`,
    message: SPACING_MESSAGE,
  },
  {
    selector: `${SPACING_PROPERTY} > TemplateLiteral > TemplateElement[value.raw=/(^|\\s)[+-]?[0-9.]*(px|rem|em|vh|vw|%)/i]`,
    message: SPACING_MESSAGE,
  },
  {
    selector:
      'TaggedTemplateExpression > TemplateLiteral > TemplateElement[value.raw=/(margin|padding|gap)(-[a-z]+)*\\s*:\\s*[^;]*[0-9](px|rem|em|%)/i]',
    message: SPACING_MESSAGE,
  },
];

// Warns on zero lengths with a unit; write them unitless ('0px' → '0', '0px solid' → '0 solid').
// Checks string values of any object property for an all-zero number (0, 0.0, .0, optional sign)
// followed by a length unit, as its own token ('0px', '0px solid', '0px!important').
// Not reported (key exclusions also cover nested responsive values, e.g. flex: { xs: … }):
// - spacing keys (they use theme.spacing(0))
// - custom properties (--*)
// - flex, flex-basis and line-height (a bare 0 means something else there)
// - values containing a function or quotes (unitless 0 can be invalid in functions; quoted text isn't a length)
// Not checked: template literals and DOM style assignments.
// If a non-CSS string matches, disable inline with a reason.
const ZERO_NUMBER = String.raw`[+-]?(?:0+(?:\.0+)?|\.0+)`;
const LENGTH_UNIT = String.raw`(?:px|pt|pc|cm|mm|in|q|r?(?:em|ex|ch|cap|ic|lh)|(?:[sld]?v|cq)(?:w|h|i|b|min|max))`;
const ZERO_LENGTH_VALUE = String.raw`/(?:^|[\s,])${ZERO_NUMBER}${LENGTH_UNIT}(?:$|[\s,!])/i`;
const ZERO_LENGTH_SKIPPED_VALUE = String.raw`/[("']/`;
const ZERO_LENGTH_EXCLUDED_KEYS = '/^(?:flex|flexBasis|flex-basis|lineHeight|line-height)$/';

const ZERO_LENGTH_RESTRICTIONS = [
  {
    selector: `Property > Literal.value[value=${ZERO_LENGTH_VALUE}]:not([value=${ZERO_LENGTH_SKIPPED_VALUE}]):not(:matches(Property[key.name=${SPACING_KEY}], Property[key.value=${SPACING_KEY}], Property[key.name=/^--/], Property[key.value=/^--/], Property[key.name=${ZERO_LENGTH_EXCLUDED_KEYS}], Property[key.value=${ZERO_LENGTH_EXCLUDED_KEYS}]) Literal)`,
    message: "Write zero lengths without a unit: use '0' (e.g. '0 solid'). Spacing properties use theme.spacing(0) instead.",
  },
];

const NON_SPACING_SYNTAX_RESTRICTIONS = [
  {
    selector: ":matches(PropertyDefinition, MethodDefinition)[accessibility='private']",
    message: 'Use # prefix for private instead',
  },
  {
    selector: "CallExpression[callee.object.name='document'][callee.property.name='getElementById']",
    message:
      'Do not use document.getElementById directly. Use getGVElementById(mapId, suffix) / getGVElementByFullId(mapId, fullId) / getGVRootElement(mapId) from @/core/utils/dom-helper. This keeps DOM ids map-scoped and avoids cross-map collisions.',
  },
  {
    selector: "CallExpression[callee.object.name='document'][callee.property.name=/^querySelector(All)?$/]",
    message:
      'Do not use document.querySelector(All) directly. Use queryGVSelector(mapId, selector) / queryGVSelectorAll(mapId, selector) from @/core/utils/dom-helper. This keeps DOM queries map-scoped and avoids cross-map collisions.',
  },
  {
    selector: "JSXAttribute[name.name='role'][value.value='button']",
    message:
      'Do not hand-roll role="button". Use ButtonBase (cards/rows), ListItemButton (list rows), IconButton (icons) or Button from their @/ui/... module, which provide focus, Enter/Space and disabled semantics natively. See "Use Semantic Elements for Interactions" in docs/development/conventions/accessibility.md.',
  },
  {
    selector: 'Property[key.name=/^border(Top|Bottom)?(Left|Right)?Radius$/] > Literal',
    message:
      'Use a border-radius token: theme.shape.borderRadius{None,Sm,Md,Lg,Full} in style modules, or GEOVIEW_SHAPE.* from @/ui/style/default in @/ui, theme overrides and cssText. See docs/development/conventions/styling-best-practices.md §7. Literal values are off-scale, and numbers are multiplied by the base inside sx.',
  },
  {
    selector: 'Property[key.name=/^border(Top|Bottom)?(Left|Right)?Radius$/] > TemplateLiteral[expressions.length=0]',
    message:
      'Use a border-radius token: theme.shape.borderRadius{None,Sm,Md,Lg,Full} in style modules, or GEOVIEW_SHAPE.* from @/ui/style/default in @/ui, theme overrides and cssText. See docs/development/conventions/styling-best-practices.md §7.',
  },
  {
    selector: "Property[key.name=/^border(Top|Bottom)?(Left|Right)?Radius$/] > MemberExpression[property.name='borderRadius']",
    message:
      'Use a border-radius token: theme.shape.borderRadius{None,Sm,Md,Lg,Full} in style modules, or GEOVIEW_SHAPE.* from @/ui/style/default in @/ui, theme overrides and cssText. See docs/development/conventions/styling-best-practices.md §7. theme.shape.borderRadius is a number, so inside sx it renders 6 × 6 = 36px.',
  },
];

const BASE_SYNTAX_RESTRICTIONS = [...SPACING_RESTRICTIONS, ...NON_SPACING_SYNTAX_RESTRICTIONS];

const config = [
  js.configs.recommended,
  // Ignores (actually recommended to be first in the whole config logic)
  {
    ignores: ['node_modules/', 'dist/', 'eslint.config.js', 'global.d.ts', 'react-jsx-global.d.ts'],
  },

  // Core logic for TypeScript files
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      parser: tsparser,
      parserOptions: {
        project: true,
        ecmaFeatures: { jsx: true },
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
      globals: {
        window: 'readonly',
        document: 'readonly',
        console: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        setInterval: 'readonly',
        clearInterval: 'readonly',
        React: 'readonly',
        JSX: 'readonly',
        NodeJS: 'readonly',
        fetch: 'readonly',
        process: 'readonly',
        performance: 'readonly',
        navigator: 'readonly',
        crypto: 'readonly',
        self: 'readonly',
        requestAnimationFrame: 'readonly',
        cancelAnimationFrame: 'readonly',
        location: 'readonly',
        localStorage: 'readonly',
        Image: 'readonly',
        TrustedHTML: 'readonly',
        btoa: 'readonly',
        structuredClone: 'readonly',
      },
    },
    plugins: {
      '@typescript-eslint': tseslint,
      react: react,
      'react-hooks': reactHooks,
      'jsx-a11y': jsxA11y,
      prettier: prettier,
      import: importPlugin,
    },
    settings: {
      react: { version: 'detect' },
      // Map MUI / @/ui components to the DOM element they render so jsx-a11y can see them
      'jsx-a11y': {
        polymorphicPropName: 'component',
        components: {
          Box: 'div',
          Stack: 'div',
          Grid: 'div',
          Paper: 'div',
          Card: 'div',
          CardContent: 'div',
          Avatar: 'div',
          Typography: 'p',
          List: 'ul',
          ListItem: 'li',
          SvgIcon: 'svg',
          CardMedia: 'img',
        },
      },
      // Resolves the `@/` alias and relative paths so import/no-cycle can follow internal imports
      'import/resolver': {
        [fileURLToPath(new URL('./eslint-import-resolver-geoview.cjs', import.meta.url))]: {},
      },
      'import/parsers': {
        '@typescript-eslint/parser': ['.ts', '.tsx'],
      },
    },
    rules: {
      // React rules
      'react/prop-types': 'off',
      'react/jsx-uses-react': 'off',
      'react/react-in-jsx-scope': 'off',
      'react/jsx-filename-extension': [
        1, // Warning
        {
          extensions: ['.js', '.ts', '.tsx'],
        },
      ],
      'react/no-find-dom-node': 0,
      'react/jsx-props-no-spreading': 'off',
      'react/require-default-props': 'off',
      'react/no-array-index-key': 'error',
      'react/no-danger': 'error',
      'react/jsx-no-useless-fragment': 'error',
      'react/no-unstable-nested-components': 'error',
      'react/destructuring-assignment': ['error', 'always'],
      'react/no-unused-prop-types': 'error',

      // TypeScript rules
      '@typescript-eslint/consistent-type-imports': [
        'error',
        {
          prefer: 'type-imports',
          fixStyle: 'separate-type-imports',
        },
      ],
      '@typescript-eslint/no-import-type-side-effects': 'error',
      'no-useless-constructor': 'off',
      '@typescript-eslint/no-useless-constructor': 'error',
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': ['warn', { args: 'all', argsIgnorePattern: '^_|^event$|^sender$' }],
      '@typescript-eslint/no-unnecessary-type-assertion': 'warn',
      '@typescript-eslint/no-inferrable-types': 'warn',
      'no-use-before-define': 'off',
      '@typescript-eslint/no-use-before-define': 'error',
      'no-shadow': 'off',
      '@typescript-eslint/no-shadow': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unsafe-assignment': 'off', // Think about turning this on eventually
      '@typescript-eslint/no-unsafe-member-access': 'off', // Think about turning this on eventually
      '@typescript-eslint/no-unsafe-call': 'off', // Think about turning this on eventually
      '@typescript-eslint/class-methods-use-this': [
        1, // Warning
        {
          ignoreOverrideMethods: true,
        },
      ],
      '@typescript-eslint/explicit-member-accessibility': [
        'error',
        {
          accessibility: 'no-public',
        },
      ],
      '@typescript-eslint/no-non-null-assertion': 'off',
      'require-await': 1, // Warning
      '@typescript-eslint/await-thenable': 'warn',
      '@typescript-eslint/prefer-promise-reject-errors': 'off',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/no-unsafe-function-type': 'error',
      '@typescript-eslint/no-floating-promises': [
        'error',
        {
          ignoreVoid: false,
        },
      ],
      '@typescript-eslint/explicit-function-return-type': [
        1,
        {
          allowExpressions: true,
          allowTypedFunctionExpressions: true,
        },
      ],

      // React Hooks rules
      'react-hooks/rules-of-hooks': 'error', // Checks rules of Hooks
      'react-hooks/exhaustive-deps': 'error', // Checks effect dependencies

      // Import rules
      'import/prefer-default-export': 'off',
      'import/extensions': 'off',
      'import/no-extraneous-dependencies': 'off',
      'import/no-unresolved': 'off',
      'import/no-cycle': 'error',

      // JSX A11y rules
      'jsx-a11y/anchor-is-valid': [
        'error',
        {
          components: ['Link'],
          specialLink: ['to', 'hrefLeft', 'hrefRight'],
          aspects: ['noHref', 'invalidHref', 'preferButton'],
        },
      ],
      'jsx-a11y/no-noninteractive-tabindex': 'error',
      // Only pointer/click-style handlers count as "interactions"; keyboard delegation, blur, hover and drag/drop containers are legitimate
      'jsx-a11y/no-static-element-interactions': [
        'error',
        { handlers: ['onClick', 'onMouseDown', 'onMouseUp', 'onPointerDown', 'onPointerUp', 'onKeyPress'] },
      ],
      'jsx-a11y/no-noninteractive-element-interactions': [
        'error',
        { handlers: ['onClick', 'onMouseDown', 'onMouseUp', 'onPointerDown', 'onPointerUp', 'onKeyPress'] },
      ],
      'jsx-a11y/click-events-have-key-events': 'error',
      'jsx-a11y/interactive-supports-focus': 'error',
      // Same allowances as jsx-a11y recommended so valid ARIA composites (e.g. List role="listbox") are not flagged
      'jsx-a11y/no-noninteractive-element-to-interactive-role': [
        'error',
        {
          ul: ['listbox', 'menu', 'menubar', 'radiogroup', 'tablist', 'tree', 'treegrid'],
          ol: ['listbox', 'menu', 'menubar', 'radiogroup', 'tablist', 'tree', 'treegrid'],
          li: ['menuitem', 'menuitemradio', 'menuitemcheckbox', 'option', 'row', 'tab', 'treeitem'],
          table: ['grid'],
          td: ['gridcell'],
          fieldset: ['radiogroup', 'presentation'],
        },
      ],

      // General rules
      'no-plusplus': 'off',
      'no-param-reassign': ['error', { props: true }],
      'no-nested-ternary': 'error',
      'no-else-return': 'error',
      'max-classes-per-file': ['error', 1],
      'no-underscore-dangle': ['error', { enforceInMethodNames: true }],
      'func-names': ['error', 'as-needed'],
      'no-await-in-loop': 'error',
      'no-promise-executor-return': 'error',
      camelcase: 'error',
      'no-restricted-globals': ['error', 'event', 'name', 'length', 'isNaN'],
      'prefer-destructuring': ['error', { array: false, object: true }],
      'prefer-const': 'error',
      'no-console': 'error',
      'no-alert': 'error',
      'no-cond-assign': ['error', 'always'],
      'no-loop-func': 'error',
      'no-bitwise': 'error',
      'no-continue': 'error',
      eqeqeq: 'error',
      'eol-last': 'error',
      'no-restricted-imports': [
        'error',
        {
          patterns: RESTRICTED_IMPORT_PATTERNS,
        },
      ],
      'no-restricted-syntax': [1, ...BASE_SYNTAX_RESTRICTIONS, ...ZERO_LENGTH_RESTRICTIONS],

      // Prettier rules
      'prettier/prettier': [
        'error',
        {
          endOfLine: 'auto',
        },
      ],
    },
  },

  // The dom-helper module is the single place allowed to touch document.* directly — it IS the wrapper.
  {
    files: ['**/core/utils/dom-helper.ts'],
    rules: {
      'no-restricted-syntax': 'off',
    },
  },

  // geoview-core internal source imports from defining modules, never from barrels
  {
    files: ['geoview-core/src/**/*.{ts,tsx}'],
    // Public entry points / re-export files that intentionally aggregate the barrels
    ignores: [
      'geoview-core/src/app.tsx',
      'geoview-core/src/index.ts',
      'geoview-core/src/core/types/external-types.ts',
      'geoview-core/src/core/types/global-types.ts',
    ],
    rules: {
      'no-restricted-imports': ['error', { paths: RESTRICTED_BARREL_PATHS, patterns: RESTRICTED_IMPORT_PATTERNS }],
    },
  },

  // Plugin source imports from defining modules too; folder index barrels are not allowed
  {
    files: ['geoview-*/src/**/*.{ts,tsx}'],
    ignores: ['geoview-core/**'],
    rules: {
      'no-restricted-imports': ['error', { paths: RESTRICTED_PLUGIN_BARREL_PATHS, patterns: RESTRICTED_IMPORT_PATTERNS }],
    },
  },

  // TODO: CYCLES - Remaining runtime import cycles (#3711). Each group only uses the other side inside function/method bodies
  // TO.DOCONT: so it is load-order safe today. Remove a group from this list once its cycle is broken; do not add new files.
  {
    files: [
      // Recursive React components rendering each other
      'geoview-core/src/core/components/layers/left-panel/layers-list.tsx',
      'geoview-core/src/core/components/layers/left-panel/single-layer.tsx',
      'geoview-custom-legend/src/components/group-item.tsx',
      'geoview-custom-legend/src/components/legend-item.tsx',
      // Export canvas layout and export utilities call each other
      'geoview-core/src/core/components/export/canvas-layout.tsx',
      'geoview-core/src/core/components/export/utilities.ts',
      // Generic utilities use Fetch, and Fetch uses delay/XML/encoding helpers from utilities
      'geoview-core/src/core/utils/fetch-helper.ts',
      'geoview-core/src/core/utils/utilities.ts',
      // MapViewer creates the ControllerRegistry; controllers use MapViewer statics (computeEffectiveLayerScales, DEFAULT_STOPS)
      'geoview-core/src/geo/map/map-viewer.ts',
      'geoview-core/src/core/controllers/base/controller-registry.ts',
      'geoview-core/src/core/controllers/layer-controller.ts',
      'geoview-core/src/core/controllers/layer-set-controller.ts',
      // Projection, GeoUtilities and GeometryApi static helpers call each other
      'geoview-core/src/geo/utils/projection.ts',
      'geoview-core/src/geo/utils/utilities.ts',
      'geoview-core/src/geo/layer/geometry/geometry.ts',
      // Layer config entry classes and GeoView/GV layer classes reference each other
      'geoview-core/src/api/config/validation-classes/raster-validation-classes/ogc-wms-layer-entry-config.ts',
      'geoview-core/src/api/config/validation-classes/raster-validation-classes/ogc-wmts-layer-entry-config.ts',
      'geoview-core/src/geo/layer/geoview-layers/esri-layer-common.ts',
      'geoview-core/src/geo/layer/geoview-layers/raster/esri-dynamic.ts',
      'geoview-core/src/geo/layer/geoview-layers/raster/wms.ts',
      'geoview-core/src/geo/layer/geoview-layers/raster/wmts.ts',
      'geoview-core/src/geo/layer/geoview-layers/vector/esri-feature.ts',
      'geoview-core/src/geo/layer/geoview-layers/vector/ogc-feature.ts',
      'geoview-core/src/geo/layer/geoview-layers/vector/wfs.ts',
      'geoview-core/src/geo/layer/gv-layers/raster/gv-esri-dynamic.ts',
      'geoview-core/src/geo/layer/gv-layers/raster/gv-wms.ts',
      // FIXME: AbstractBaseGVLayer imports its subclass GVGroupLayer (instanceof); evaluating the base first would hit a TDZ error
      'geoview-core/src/geo/layer/gv-layers/abstract-base-layer.ts',
      'geoview-core/src/geo/layer/gv-layers/abstract-gv-layer.ts',
      'geoview-core/src/geo/layer/gv-layers/gv-group-layer.ts',
    ],
    rules: {
      'import/no-cycle': 'off',
    },
  },

  // JavaScript files (without type-aware linting)
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
      globals: {
        window: 'readonly',
        document: 'readonly',
        console: 'readonly',
        process: 'readonly',
        __dirname: 'readonly',
        module: 'readonly',
        require: 'readonly',
      },
    },
    rules: {
      // General JS linting rules (no type-aware rules)
      'no-console': 'off',
      'no-unused-vars': 'warn',
    },
  },
];

export default [
  ...config,
  {
    basePath: PACKAGES_ROOT,
    files: ['geoview-*/src/**/*.{js,jsx,ts,tsx}'],
    ignores: [
      // Theme definitions own the scale and deprecated compatibility values.
      'geoview-core/src/ui/style/**',
      '**/*.d.ts',
      // PDF/canvas layout sizes describe exported artwork, not viewer UI.
      'geoview-core/src/core/components/export/layout-styles.ts',
    ],
    rules: {
      'no-restricted-syntax': [
        1, // Match the existing restricted-syntax warning level.
        ...BASE_SYNTAX_RESTRICTIONS,
        ...TYPOGRAPHY_RESTRICTIONS,
        ...ZERO_LENGTH_RESTRICTIONS,
      ],
    },
  },
  {
    // Keep dom-helper's existing DOM-access allowance without disabling typography checks.
    basePath: PACKAGES_ROOT,
    files: ['geoview-core/src/core/utils/dom-helper.ts'],
    rules: { 'no-restricted-syntax': [1, ...TYPOGRAPHY_RESTRICTIONS, ...ZERO_LENGTH_RESTRICTIONS] },
  },
  {
    // PDF/canvas export artwork has fixed dimensions independent of the viewer theme.
    basePath: PACKAGES_ROOT,
    files: ['geoview-core/src/core/components/export/layout-styles.ts'],
    rules: {
      'no-restricted-syntax': [1, ...NON_SPACING_SYNTAX_RESTRICTIONS, ...ZERO_LENGTH_RESTRICTIONS],
    },
  },
  {
    basePath: PACKAGES_ROOT,
    files: ['geoview-core/src/core/components/export/utilities.ts'],
    rules: {
      'no-restricted-syntax': [1, ...NON_SPACING_SYNTAX_RESTRICTIONS, ...TYPOGRAPHY_RESTRICTIONS, ...ZERO_LENGTH_RESTRICTIONS],
    },
  },
];
