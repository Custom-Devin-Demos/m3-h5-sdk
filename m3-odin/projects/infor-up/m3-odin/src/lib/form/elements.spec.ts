import { XmlNames } from './constants';
import {
   Button,
   CheckBox,
   ComboBox,
   ComboBoxItem,
   Constraint,
   ControlType,
   DatePicker,
   FormControl,
   GroupBox,
   Label,
   List,
   ListCell,
   ListColumn,
   ListRow,
   Panel,
   Position,
   TextBox,
} from './elements';

// ─── Constraint ─────────────────────────────────────────────────────────────

describe('Constraint', () => {
   it('should have default values', () => {
      const c = new Constraint();
      expect(c.isNumeric).toBe(false);
      expect(c.isUpper).toBe(false);
      expect(c.maxLength).toBe(0);
      expect(c.maxDecimals).toBe(0);
   });

   it('should allow setting properties', () => {
      const c = new Constraint();
      c.isNumeric = true;
      c.isUpper = true;
      c.maxLength = 15;
      c.maxDecimals = 2;
      expect(c.isNumeric).toBe(true);
      expect(c.isUpper).toBe(true);
      expect(c.maxLength).toBe(15);
      expect(c.maxDecimals).toBe(2);
   });
});

// ─── Position ───────────────────────────────────────────────────────────────

describe('Position', () => {
   it('should allow setting positional properties', () => {
      const p = new Position();
      p.top = 1;
      p.left = 2;
      p.width = 30;
      p.height = 5;
      expect(p.top).toBe(1);
      expect(p.left).toBe(2);
      expect(p.width).toBe(30);
      expect(p.height).toBe(5);
   });
});

// ─── ControlType ────────────────────────────────────────────────────────────

describe('ControlType', () => {
   it('should have correct numeric type values', () => {
      expect(ControlType.label).toBe(1);
      expect(ControlType.textBox).toBe(2);
      expect(ControlType.checkBox).toBe(3);
      expect(ControlType.comboBox).toBe(4);
      expect(ControlType.datePicker).toBe(5);
      expect(ControlType.groupBox).toBe(6);
      expect(ControlType.button).toBe(7);
      expect(ControlType.list).toBe(8);
      expect(ControlType.listColumn).toBe(9);
   });

   it('should return correct names for types', () => {
      expect(ControlType.getName(ControlType.label)).toBe('Label');
      expect(ControlType.getName(ControlType.textBox)).toBe('TextBox');
      expect(ControlType.getName(ControlType.checkBox)).toBe('CheckBox');
      expect(ControlType.getName(ControlType.comboBox)).toBe('ComboBox');
      expect(ControlType.getName(ControlType.datePicker)).toBe('DatePicker');
      expect(ControlType.getName(ControlType.groupBox)).toBe('GroupBox');
      expect(ControlType.getName(ControlType.button)).toBe('Button');
      expect(ControlType.getName(ControlType.list)).toBe('List');
      expect(ControlType.getName(ControlType.listColumn)).toBe('ListColumn');
   });

   it('should return null for unknown type', () => {
      expect(ControlType.getName(999)).toBeNull();
   });
});

// ─── FormControl ────────────────────────────────────────────────────────────

describe('FormControl', () => {
   it('should set type in constructor', () => {
      const ctrl = new FormControl(ControlType.textBox);
      expect(ctrl.type).toBe(ControlType.textBox);
   });

   it('should have base properties', () => {
      const ctrl = new FormControl(ControlType.label);
      ctrl.name = 'W1CUNO';
      ctrl.id = 'ctrl-1';
      ctrl.isEnabled = true;
      ctrl.isVisible = true;
      ctrl.value = 'hello';
      ctrl.fieldHelp = 'CUNO';
      ctrl.tabIndex = 10;

      expect(ctrl.name).toBe('W1CUNO');
      expect(ctrl.id).toBe('ctrl-1');
      expect(ctrl.isEnabled).toBe(true);
      expect(ctrl.isVisible).toBe(true);
      expect(ctrl.value).toBe('hello');
      expect(ctrl.fieldHelp).toBe('CUNO');
      expect(ctrl.tabIndex).toBe(10);
   });

   it('should return type name', () => {
      const ctrl = new FormControl(ControlType.textBox);
      expect(ctrl.getTypeName()).toBe('TextBox');
   });

   it('should return position values when position is set', () => {
      const ctrl = new FormControl(ControlType.textBox);
      const pos = new Position();
      pos.top = 3;
      pos.left = 5;
      pos.width = 20;
      ctrl.position = pos;
      expect(ctrl.getTop()).toBe(3);
      expect(ctrl.getLeft()).toBe(5);
      expect(ctrl.getWidth()).toBe(20);
   });

   it('should return -1 when no position', () => {
      const ctrl = new FormControl(ControlType.textBox);
      expect(ctrl.getTop()).toBe(-1);
      expect(ctrl.getLeft()).toBe(-1);
      expect(ctrl.getWidth()).toBe(-1);
   });
});

// ─── TextBox ────────────────────────────────────────────────────────────────

describe('TextBox', () => {
   it('should have textBox type by default', () => {
      const tb = new TextBox();
      expect(tb.type).toBe(ControlType.textBox);
   });

   it('should allow custom type via constructor', () => {
      const tb = new TextBox(ControlType.datePicker);
      expect(tb.type).toBe(ControlType.datePicker);
   });

   it('should have TextBox-specific properties', () => {
      const tb = new TextBox();
      tb.isReverse = true;
      tb.isHighIntensity = true;
      tb.isBrowsable = true;
      tb.isRightAligned = true;
      tb.isPosition = true;

      expect(tb.isReverse).toBe(true);
      expect(tb.isHighIntensity).toBe(true);
      expect(tb.isBrowsable).toBe(true);
      expect(tb.isRightAligned).toBe(true);
      expect(tb.isPosition).toBe(true);
   });

   it('should return true for isNumeric when constraint is numeric', () => {
      const tb = new TextBox();
      const constraint = new Constraint();
      constraint.isNumeric = true;
      tb.constraint = constraint;
      expect(tb.isNumeric()).toBe(true);
   });

   it('should return false for isNumeric when constraint is not numeric', () => {
      const tb = new TextBox();
      const constraint = new Constraint();
      constraint.isNumeric = false;
      tb.constraint = constraint;
      expect(tb.isNumeric()).toBe(false);
   });

   it('should return falsy for isNumeric when no constraint', () => {
      const tb = new TextBox();
      expect(tb.isNumeric()).toBeFalsy();
   });
});

// ─── CheckBox ───────────────────────────────────────────────────────────────

describe('CheckBox', () => {
   it('should have checkBox type', () => {
      const cb = new CheckBox();
      expect(cb.type).toBe(ControlType.checkBox);
   });

   it('should have isChecked property', () => {
      const cb = new CheckBox();
      cb.isChecked = true;
      expect(cb.isChecked).toBe(true);
      cb.isChecked = false;
      expect(cb.isChecked).toBe(false);
   });
});

// ─── ComboBoxItem ───────────────────────────────────────────────────────────

describe('ComboBoxItem', () => {
   it('should store value, text, and selection state', () => {
      const item = new ComboBoxItem();
      item.value = '10';
      item.text = 'New';
      item.isSelected = true;

      expect(item.value).toBe('10');
      expect(item.text).toBe('New');
      expect(item.isSelected).toBe(true);
   });
});

// ─── ComboBox ───────────────────────────────────────────────────────────────

describe('ComboBox', () => {
   it('should have comboBox type', () => {
      const combo = new ComboBox();
      expect(combo.type).toBe(ControlType.comboBox);
   });

   it('should have empty items array by default', () => {
      const combo = new ComboBox();
      expect(combo.items).toEqual([]);
   });

   it('should store selected item', () => {
      const combo = new ComboBox();
      const item = new ComboBoxItem();
      item.value = '1';
      item.text = 'Option 1';
      combo.selected = item;
      expect(combo.selected.value).toBe('1');
   });

   it('should have isEditable and isPosition properties', () => {
      const combo = new ComboBox();
      combo.isEditable = true;
      combo.isPosition = true;
      expect(combo.isEditable).toBe(true);
      expect(combo.isPosition).toBe(true);
   });

   it('should store command and commandValue', () => {
      const combo = new ComboBox();
      combo.command = 'KEY';
      combo.commandValue = 'ENTER';
      expect(combo.command).toBe('KEY');
      expect(combo.commandValue).toBe('ENTER');
   });
});

// ─── Button ─────────────────────────────────────────────────────────────────

describe('Button', () => {
   it('should have button type', () => {
      const btn = new Button();
      expect(btn.type).toBe(ControlType.button);
   });

   it('should store command, commandValue, progId, arguments', () => {
      const btn = new Button();
      btn.command = 'KEY';
      btn.commandValue = 'F3';
      btn.progId = 'CRS610';
      btn.arguments = 'param1';

      expect(btn.command).toBe('KEY');
      expect(btn.commandValue).toBe('F3');
      expect(btn.progId).toBe('CRS610');
      expect(btn.arguments).toBe('param1');
   });
});

// ─── Label ──────────────────────────────────────────────────────────────────

describe('Label', () => {
   it('should have label type', () => {
      const lbl = new Label();
      expect(lbl.type).toBe(ControlType.label);
   });

   it('should store toolTip', () => {
      const lbl = new Label();
      lbl.toolTip = 'Customer number';
      expect(lbl.toolTip).toBe('Customer number');
   });

   it('should store boolean properties', () => {
      const lbl = new Label();
      lbl.isFixed = true;
      lbl.isAdditionalInfo = true;
      lbl.isEmphasized = true;
      lbl.isColon = true;

      expect(lbl.isFixed).toBe(true);
      expect(lbl.isAdditionalInfo).toBe(true);
      expect(lbl.isEmphasized).toBe(true);
      expect(lbl.isColon).toBe(true);
   });

   it('should store id', () => {
      const lbl = new Label();
      lbl.id = 'WWTXT1';
      expect(lbl.id).toBe('WWTXT1');
   });
});

// ─── GroupBox ───────────────────────────────────────────────────────────────

describe('GroupBox', () => {
   it('should have groupBox type', () => {
      const gb = new GroupBox();
      expect(gb.type).toBe(ControlType.groupBox);
   });

   it('should have isLine property', () => {
      const gb = new GroupBox();
      gb.isLine = true;
      expect(gb.isLine).toBe(true);
   });

   it('should have value property from FormControl', () => {
      const gb = new GroupBox();
      gb.value = 'Group 1';
      expect(gb.value).toBe('Group 1');
   });
});

// ─── DatePicker ─────────────────────────────────────────────────────────────

describe('DatePicker', () => {
   it('should have datePicker type', () => {
      const dp = new DatePicker('yyMMdd', false);
      expect(dp.type).toBe(ControlType.datePicker);
   });

   it('should store dateFormat', () => {
      const dp = new DatePicker('yyyyMMdd', false);
      expect(dp.dateFormat).toBe('yyyyMMdd');
   });

   it('should store hideDateFormat', () => {
      const dp = new DatePicker('yyMMdd', true);
      expect(dp.hideDateFormat).toBe(true);
   });

   it('should return true for hasDateFormat check', () => {
      const dp = new DatePicker('yyMMdd', false);
      expect(dp.dateFormat).toBeTruthy();
   });

   it('should inherit TextBox properties', () => {
      const dp = new DatePicker('yyMMdd', false);
      dp.isRightAligned = true;
      expect(dp.isRightAligned).toBe(true);
   });
});

// ─── ListColumn ─────────────────────────────────────────────────────────────

describe('ListColumn', () => {
   it('should have listColumn type', () => {
      const col = new ListColumn();
      expect(col.type).toBe(ControlType.listColumn);
   });

   it('should store name and fullName', () => {
      const col = new ListColumn();
      col.name = 'CUNO';
      col.fullName = 'E5CUNO';
      expect(col.name).toBe('CUNO');
      expect(col.fullName).toBe('E5CUNO');
   });

   it('should store header and width', () => {
      const col = new ListColumn();
      col.header = 'Customer';
      col.width = 15;
      expect(col.header).toBe('Customer');
      expect(col.width).toBe(15);
   });

   it('should store fieldHelp', () => {
      const col = new ListColumn();
      col.fieldHelp = 'CUNO';
      expect(col.fieldHelp).toBe('CUNO');
   });

   it('should return true for isBool when category is BOOL', () => {
      const col = new ListColumn();
      col.category = XmlNames.categoryBool;
      expect(col.isBool()).toBe(true);
   });

   it('should return false for isBool when category is not BOOL', () => {
      const col = new ListColumn();
      col.category = 'IDENTIFIER';
      expect(col.isBool()).toBe(false);
   });

   it('should return true for isDate when category is DATE', () => {
      const col = new ListColumn();
      col.category = XmlNames.categoryDate;
      expect(col.isDate()).toBe(true);
   });

   it('should return false for isDate when category is not DATE', () => {
      const col = new ListColumn();
      col.category = 'ALPHA';
      expect(col.isDate()).toBe(false);
   });

   it('should return true for isNumeric when constraint is numeric', () => {
      const col = new ListColumn();
      const constraint = new Constraint();
      constraint.isNumeric = true;
      col.constraint = constraint;
      expect(col.isNumeric()).toBe(true);
   });

   it('should return true for isNumeric when columnType is S', () => {
      const col = new ListColumn();
      col.columnType = 'S';
      expect(col.isNumeric()).toBe(true);
   });

   it('should return true for isNumeric when columnType is P', () => {
      const col = new ListColumn();
      col.columnType = 'P';
      expect(col.isNumeric()).toBe(true);
   });

   it('should return false for isNumeric when no constraint and columnType is CHAR', () => {
      const col = new ListColumn();
      col.columnType = 'CHAR';
      expect(col.isNumeric()).toBe(false);
   });
});

// ─── ListRow ────────────────────────────────────────────────────────────────

describe('ListRow', () => {
   it('should store items and subItems', () => {
      const row = new ListRow();
      row.items = [{ text: 'cell1' }, { text: 'cell2' }];
      row.subItems = [{ text: 'sub1' }];
      expect(row.items.length).toBe(2);
      expect(row.subItems.length).toBe(1);
   });

   it('should store index', () => {
      const row = new ListRow();
      row.index = 0;
      expect(row.index).toBe(0);
   });

   it('should store isProtected and isSelected', () => {
      const row = new ListRow();
      row.isProtected = true;
      row.isSelected = false;
      expect(row.isProtected).toBe(true);
      expect(row.isSelected).toBe(false);
   });
});

// ─── ListCell ───────────────────────────────────────────────────────────────

describe('ListCell', () => {
   it('should store text', () => {
      const cell = new ListCell();
      cell.text = 'Hello';
      expect(cell.text).toBe('Hello');
   });

   it('should store boolean display properties', () => {
      const cell = new ListCell();
      cell.isRight = true;
      cell.isBool = true;
      cell.isChecked = true;
      cell.isEditable = false;
      cell.isEnabled = true;
      cell.isHidden = false;
      cell.isUpper = true;
      cell.isReverse = false;
      cell.isHighIntensity = true;

      expect(cell.isRight).toBe(true);
      expect(cell.isBool).toBe(true);
      expect(cell.isChecked).toBe(true);
      expect(cell.isEditable).toBe(false);
      expect(cell.isEnabled).toBe(true);
      expect(cell.isHidden).toBe(false);
      expect(cell.isUpper).toBe(true);
      expect(cell.isReverse).toBe(false);
      expect(cell.isHighIntensity).toBe(true);
   });

   it('should store maxLength, minWidth, span', () => {
      const cell = new ListCell();
      cell.maxLength = 15;
      cell.minWidth = 100;
      cell.span = 2;
      expect(cell.maxLength).toBe(15);
      expect(cell.minWidth).toBe(100);
      expect(cell.span).toBe(2);
   });
});

// ─── List ───────────────────────────────────────────────────────────────────

describe('List', () => {
   it('should have list type', () => {
      const list = new List();
      expect(list.type).toBe(ControlType.list);
   });

   it('should have empty columns and items by default', () => {
      const list = new List();
      expect(list.columns).toEqual([]);
      expect(list.items).toEqual([]);
   });

   it('should store hasSubRows', () => {
      const list = new List();
      list.hasSubRows = true;
      expect(list.hasSubRows).toBe(true);
   });
});

// ─── Panel ──────────────────────────────────────────────────────────────────

describe('Panel', () => {
   it('should have empty controls map and controlList', () => {
      const panel = new Panel();
      expect(panel.controls).toEqual({});
      expect(panel.controlList).toEqual([]);
   });

   it('should get value from controls map', () => {
      const panel = new Panel();
      const tb = new TextBox();
      tb.value = 'hello';
      panel.controls['W1CUNO'] = tb;
      expect(panel.getValue('W1CUNO')).toBe('hello');
   });

   it('should return default value when control not found', () => {
      const panel = new Panel();
      expect(panel.getValue('MISSING', 'default')).toBe('default');
   });

   it('should return undefined when control not found and no default', () => {
      const panel = new Panel();
      expect(panel.getValue('MISSING')).toBeUndefined();
   });

   it('should get control by name', () => {
      const panel = new Panel();
      const tb = new TextBox();
      tb.name = 'W1CUNO';
      panel.controls['W1CUNO'] = tb;
      expect(panel.getControl('W1CUNO')).toBe(tb);
   });

   it('should return undefined for missing control', () => {
      const panel = new Panel();
      expect(panel.getControl('MISSING')).toBeUndefined();
   });

   it('should get multiple controls', () => {
      const panel = new Panel();
      const tb1 = new TextBox();
      tb1.name = 'A';
      const tb2 = new TextBox();
      tb2.name = 'B';
      panel.controls['A'] = tb1;
      panel.controls['B'] = tb2;
      const controls = panel.getControls(['A', 'B', 'C']);
      expect(controls.length).toBe(2);
      expect(controls[0]).toBe(tb1);
      expect(controls[1]).toBe(tb2);
   });

   it('should return empty array for getControls when no controls match', () => {
      const panel = new Panel();
      expect(panel.getControls(['X', 'Y'])).toEqual([]);
   });

   it('should get control info with label', () => {
      const panel = new Panel();

      const lbl = new Label();
      lbl.value = 'Customer';
      const lblPos = new Position();
      lblPos.top = 1;
      lblPos.left = 1;
      lblPos.width = 10;
      lbl.position = lblPos;

      const tb = new TextBox();
      tb.name = 'CUNO';
      const tbPos = new Position();
      tbPos.top = 1;
      tbPos.left = 12;
      tbPos.width = 15;
      tb.position = tbPos;

      panel.controls['CUNO'] = tb;
      panel.controlList = [lbl, tb];

      const info = panel.getControlInfo('CUNO');
      expect(info).toBeTruthy();
      expect(info.control).toBe(tb);
      expect(info.label).toBe(lbl);
   });

   it('should return null for getControlInfo when control not found', () => {
      const panel = new Panel();
      expect(panel.getControlInfo('MISSING')).toBeNull();
   });

   it('should store panel properties', () => {
      const panel = new Panel();
      panel.name = 'APA450BC';
      panel.header = 'APS450/B1';
      panel.description = 'Supplier Invoice Batch';
      panel.hideCommandBar = false;
      panel.panelSequence = 'EFGT';

      expect(panel.name).toBe('APA450BC');
      expect(panel.header).toBe('APS450/B1');
      expect(panel.description).toBe('Supplier Invoice Batch');
      expect(panel.hideCommandBar).toBe(false);
      expect(panel.panelSequence).toBe('EFGT');
   });
});
