import { HelpCommand } from '../../application/commands/HelpCommand.js';
import { InitCommand } from '../../application/commands/InitCommand.js';
import { ReadCommand } from '../../application/commands/ReadCommand.js';
import { SaveCommand } from '../../application/commands/SaveCommand.js';
import { CanvasCommand } from '../../application/commands/CanvasCommand.js';
import { CreateCommand } from '../../application/commands/CreateCommand.js';
import { DeleteCommand } from '../../application/commands/DeleteCommand.js';
import { MoveCommand } from '../../application/commands/MoveCommand.js';
import { ScaleCommand } from '../../application/commands/ScaleCommand.js';
import { SetCommand } from '../../application/commands/SetCommand.js';
import { GroupCommand } from '../../application/commands/GroupCommand.js';
import { UngroupCommand } from '../../application/commands/UngroupCommand.js';
import { AddToCommand } from '../../application/commands/AddToCommand.js';
import { FrontCommand } from '../../application/commands/FrontCommand.js';
import { BackCommand } from '../../application/commands/BackCommand.js';
import { TreeCommand } from '../../application/commands/TreeCommand.js';
import { ShowCommand } from '../../application/commands/ShowCommand.js';
import { UndoCommand } from '../../application/commands/UndoCommand.js';
import { RedoCommand } from '../../application/commands/RedoCommand.js';
import { Circle } from '../../domain/Circle.js';
import { Ellipse } from '../../domain/Ellipse.js';
import { Group } from '../../domain/Group.js';
import { Line } from '../../domain/Line.js';
import { Rect } from '../../domain/Rect.js';
import { ShapeDefinition } from '../../domain/ShapeDefinition.js';
import { Text } from '../../domain/Text.js';
import { TreeRenderer } from '../../application/TreeRenderer.js';
import type { Plugin, PluginContext } from '../../application/Public.js';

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
    ctx.register('commands', 'set', {usage:'set <id> <attr> <value>', create: (args, api) => new SetCommand(args, api.handlers)});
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
