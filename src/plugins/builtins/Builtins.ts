import { HelpCommand } from './commands/HelpCommand.js';
import { InitCommand } from './commands/InitCommand.js';
import { ReadCommand } from './commands/ReadCommand.js';
import { SaveCommand } from './commands/SaveCommand.js';
import { CanvasCommand } from './commands/CanvasCommand.js';
import { CreateCommand } from './commands/CreateCommand.js';
import { DeleteCommand } from './commands/DeleteCommand.js';
import { MoveCommand } from './commands/MoveCommand.js';
import { ScaleCommand } from './commands/ScaleCommand.js';
import { SetCommand } from './commands/SetCommand.js';
import { GroupCommand } from './commands/GroupCommand.js';
import { UngroupCommand } from './commands/UngroupCommand.js';
import { AddToCommand } from './commands/AddToCommand.js';
import { FrontCommand } from './commands/FrontCommand.js';
import { BackCommand } from './commands/BackCommand.js';
import { TreeCommand } from './commands/TreeCommand.js';
import { ShowCommand } from './commands/ShowCommand.js';
import { UndoCommand } from './commands/UndoCommand.js';
import { RedoCommand } from './commands/RedoCommand.js';
import { AttributeDispatcher, Circle, Ellipse, Group, Line, Rect, ShapeDefinition, Text,
  TreeRenderer, type Plugin, type PluginContext } from '../../application/Public.js';

export class Builtins implements Plugin {
  activate(ctx: PluginContext): void {
    ctx.register('shapes', 'rect', new ShapeDefinition('create rect <id> <x> <y> <w> <h> [fill] [in <containerId>]', Rect, ['x', 'y', 'width', 'height'], 'fill'));
    ctx.register('shapes', 'circle', new ShapeDefinition('create circle <id> <cx> <cy> <r> [fill] [in <containerId>]', Circle, ['cx', 'cy', 'r'], 'fill'));
    ctx.register('shapes', 'ellipse', new ShapeDefinition('create ellipse <id> <cx> <cy> <rx> <ry> [fill] [in <containerId>]', Ellipse, ['cx', 'cy', 'rx', 'ry'], 'fill'));
    ctx.register('shapes', 'line', new ShapeDefinition('create line <id> <x1> <y1> <x2> <y2> [stroke] [in <containerId>]', Line, ['x1', 'y1', 'x2', 'y2'], 'stroke'));
    ctx.register('shapes', 'text', new ShapeDefinition('create text <id> <x> <y> "content" [in <containerId>]', Text, ['x', 'y', 'text']));
    ctx.register('shapes', 'g', new ShapeDefinition('create g <id> [in <containerId>]', Group, []));
    ctx.register('commands', 'init', {usage:'init [w] [h]', create: args => new InitCommand(args)});
    ctx.register('commands', 'read', {usage:'read <file.svg>', create: args => new ReadCommand(args)});
    ctx.register('commands', 'save', {usage:'save [file.svg]', create: args => new SaveCommand(args)});
    ctx.register('commands', 'canvas', {usage:'canvas [w] [h]', create: args => new CanvasCommand(args)});
    ctx.register('commands', 'create', {usage:'create <type> <id> [params...] [in <containerId>]', create: (args, api) => new CreateCommand(args, api.shapes)});
    ctx.register('commands', 'delete', {usage:'delete <id>', create: args => new DeleteCommand(args)});
    ctx.register('commands', 'move', {usage:'move <id> <dx> <dy>', create: args => new MoveCommand(args)});
    ctx.register('commands', 'scale', {usage:'scale <id> <factor>', create: args => new ScaleCommand(args)});
    ctx.register('commands', 'set', {usage:'set <id> <attr> <value>', create: (args, api) => new SetCommand(args, new AttributeDispatcher(api.handlers))});
    ctx.register('commands', 'group', {usage:'group <newGid> <id1> <id2>...', create: args => new GroupCommand(args)});
    ctx.register('commands', 'ungroup', {usage:'ungroup <gid>', create: args => new UngroupCommand(args)});
    ctx.register('commands', 'addto', {usage:'addto <gid> <id>', create: args => new AddToCommand(args)});
    ctx.register('commands', 'front', {usage:'front <id>', create: args => new FrontCommand(args)});
    ctx.register('commands', 'back', {usage:'back <id>', create: args => new BackCommand(args)});
    ctx.register('commands', 'tree', {usage:'tree [id]', create: (args, api) => new TreeCommand(args, new TreeRenderer(api.decorators))});
    ctx.register('commands', 'show', {usage:'show <id>', create: args => new ShowCommand(args)});
    ctx.register('commands', 'undo', {usage:'undo', create: args => new UndoCommand(args)});
    ctx.register('commands', 'redo', {usage:'redo', create: args => new RedoCommand(args)});
    ctx.register('commands', 'help', {usage:'help', create: (args, api) => new HelpCommand(args, api.usages(), api.shapes.usages())});
  }
}
export default new Builtins();
