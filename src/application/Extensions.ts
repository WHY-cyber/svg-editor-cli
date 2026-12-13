import type { Drawing } from '../domain/Drawing.js';
import type { Shape } from '../domain/Shape.js';
import type { ShapeProvider } from '../domain/ShapeProvider.js';
import type { ShapeFactory } from '../domain/ShapeFactory.js';
import type { Arguments } from './Arguments.js';
import type { Command } from './Command.js';

export interface AttributeHandler {
  handles(shape: Shape, attr: string): boolean;
  apply(shape: Shape, attr: string, value: string): string | void;
}
export interface TreeDecorator {
  prepare?(current: Drawing, saved: Drawing): void;
  suffix(node: Shape | undefined): string;
}
export interface Bindings {
  readonly shapes: ShapeFactory;
  readonly handlers: readonly AttributeHandler[];
  readonly decorators: readonly TreeDecorator[];
  usages(): string[];
}
export interface CommandProvider {
  readonly usage: string;
  create(args: Arguments, api: Bindings): Command;
}
export interface Points {
  shapes: ShapeProvider;
  commands: CommandProvider;
  decorators: TreeDecorator;
  attributes: AttributeHandler;
}
export interface PluginContext {
  register<K extends keyof Points>(category: K, name: string, item: Points[K]): void;
}
export type Options = Readonly<Record<string,unknown>>;
export interface Plugin {
  activate(ctx: PluginContext, options: Options): void | Promise<void>;
}
