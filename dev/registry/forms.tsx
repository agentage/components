import type { CategoryEntry } from '../registry';
import { more, sections } from './sections';
import * as Checkbox from '../demos/checkbox';
import * as DatePicker from '../demos/date-picker';
import * as FormField from '../demos/form-field';
import * as InlineEdit from '../demos/inline-edit';
import * as Input from '../demos/input';
import * as Label from '../demos/label';
import * as RadioGroup from '../demos/radio-group';
import * as SettingsLayout from '../demos/settings-layout';
import * as SearchField from '../demos/search-field';
import * as SecretInput from '../demos/secret-input';
import * as Section from '../demos/section';
import * as MultiSelect from '../demos/multi-select';
import * as Select from '../demos/select';
import * as ToggleGroup from '../demos/toggle-group';
import * as TreeSelect from '../demos/tree-select';

export const FORMS: CategoryEntry = {
  slug: 'forms',
  label: 'Forms',
  description: 'Fields, pickers, toggles and form layout.',
  components: [
    {
      slug: 'input',
      name: 'Input and Textarea',
      core: true,
      description: 'Text fields: md 32 px at 14 px, sm 28 px at 13 px, mono and auto-grow options.',
      exports: ['Input', 'Textarea'],
      parts: ['fieldVariants'],
      demos: sections(Input),
    },
    {
      slug: 'settings-layout',
      name: 'SettingsLayout',
      description:
        'The app settings frame: section list with search, sections with a title and note, rows with the label at the left and the control at the right.',
      exports: ['SettingsLayout', 'SettingsSection', 'SettingsHeading', 'SettingsRow'],
      parts: [],
      demos: sections(SettingsLayout),
    },
    {
      slug: 'search-field',
      name: 'SearchField',
      core: true,
      description:
        'A search or filter field: leading icon, trailing slot (Kbd or IconButton), 32 or 28 px, one ring on the whole field.',
      exports: ['SearchField'],
      parts: ['IconButton', 'Kbd'],
      demos: sections(SearchField),
    },
    {
      slug: 'secret-input',
      name: 'SecretInput',
      description: 'Write-only key field: masked, reveal while unsaved, set-only once stored.',
      exports: ['SecretInput'],
      parts: ['Input', 'IconButton', 'fieldVariants'],
      demos: sections(SecretInput),
    },
    {
      slug: 'select',
      name: 'Select',
      core: true,
      description: 'A single choice from a list, with an optional search box.',
      exports: ['Select'],
      parts: ['fieldVariants'],
      demos: sections(Select),
    },
    {
      slug: 'multi-select',
      name: 'MultiSelect',
      description: 'Several values from a list, for a filter; nothing picked means all.',
      exports: ['MultiSelect'],
      parts: ['DropdownMenu', 'fieldVariants'],
      demos: sections(MultiSelect),
    },
    {
      slug: 'tree-select',
      name: 'TreeSelect',
      description: 'A popover picker over a searchable tree, single or multiple.',
      exports: ['TreeSelect'],
      parts: ['NavRow', 'fieldVariants', 'Truncate'],
      demos: sections(TreeSelect),
    },
    {
      slug: 'date-picker',
      name: 'DatePicker',
      description: 'A day field, or a range with presets and relative input such as 6h.',
      exports: ['DatePicker'],
      parts: ['fieldVariants'],
      demos: sections(DatePicker),
    },
    {
      slug: 'checkbox-and-switch',
      name: 'Checkbox and Switch',
      description: 'Binary controls, each in md and sm.',
      exports: ['Checkbox', 'Switch'],
      parts: [],
      demos: sections(Checkbox),
    },
    {
      slug: 'radio-group',
      name: 'RadioGroup',
      description: 'One choice from a short visible list.',
      exports: ['RadioGroup', 'RadioGroupItem'],
      parts: [],
      demos: sections(RadioGroup),
    },
    {
      slug: 'toggle-group',
      name: 'ToggleGroup',
      description: 'A radio group of buttons, as a grid or a joined segmented control.',
      exports: ['ToggleGroup', 'ToggleButton'],
      parts: [],
      demos: sections(ToggleGroup),
    },
    {
      slug: 'form-field',
      name: 'FormField',
      core: true,
      description: 'Label, hint, error and a live preview around one control, stacked or in a row.',
      exports: ['FormField', 'Label'],
      parts: [],
      demos: [...sections(FormField), ...more('Label', Label)],
    },
    {
      slug: 'section',
      name: 'Section',
      description: 'A settings section: label column, body and an optional collapse.',
      exports: ['Section', 'SectionLabel'],
      parts: [],
      demos: sections(Section),
    },
    {
      slug: 'inline-edit',
      name: 'InlineEdit',
      description: 'Text that turns into a field in place; read and edit share one box.',
      exports: ['InlineEdit'],
      parts: [],
      demos: sections(InlineEdit),
    },
  ],
};
