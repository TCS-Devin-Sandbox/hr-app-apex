import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService, errorsFrom } from '../core/services/api.service';
import { Errors } from '../shared/form-fields';
import { read } from '../shared/read';

type Node = { employeeId: number; employeeName: string; jobTitle: string; children: Node[] };

// APEX: f101 P4 Hierarchy tree and Collapse All/Expand All, export/f101/readable/application/pages/p00004.yaml:80,93,203,242.
// ASSUMPTION: A18 (hierarchy view is reconstructed).
@Component({
  selector: 'app-hierarchy',
  imports: [RouterLink, NgTemplateOutlet, Errors],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="panel block">
      <div class="actions"><button type="button" (click)="toggleAll(false)">Collapse All</button><button type="button" (click)="toggleAll(true)">Expand All</button></div>
      <app-errors [errors]="errorsFrom(tree.error())" />
      <ng-container *ngTemplateOutlet="branch; context: { $implicit: tree.value() ?? [] }" />
    </section>
    <ng-template #branch let-nodes>
      <ul class="tree">
        @for (node of nodes; track node.employeeId) {
          <li>
            @if (node.children.length) {
              <button type="button" [attr.aria-expanded]="expanded().has(node.employeeId)" [attr.aria-label]="node.employeeName" (click)="toggle(node.employeeId)">{{ expanded().has(node.employeeId) ? '−' : '+' }}</button>
            }
            <a [routerLink]="['/employees', node.employeeId]">{{ node.employeeName }}</a>
            <span>{{ node.jobTitle }}</span>
            @if (node.children.length && expanded().has(node.employeeId)) {
              <ng-container *ngTemplateOutlet="branch; context: { $implicit: node.children }" />
            }
          </li>
        }
      </ul>
    </ng-template>
  `,
})
export class Hierarchy {
  readonly expanded = signal(new Set<number>());
  readonly tree;
  readonly errorsFrom = errorsFrom;
  constructor(api: ApiService) { this.tree = read<Node[]>(api, 'hierarchy'); }
  toggle(id: number) {
    const ids = new Set(this.expanded());
    if (ids.has(id)) ids.delete(id); else ids.add(id);
    this.expanded.set(ids);
  }
  toggleAll(expand: boolean) {
    const ids = new Set<number>();
    const visit = (nodes: Node[]) => {
      for (const node of nodes) { ids.add(node.employeeId); visit(node.children); }
    };
    if (expand) visit(this.tree.value() ?? []);
    this.expanded.set(ids);
  }
}
