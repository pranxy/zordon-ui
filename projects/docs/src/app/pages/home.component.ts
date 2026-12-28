import { TitleCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ZdAlert } from '@pranxy/zordon-ui/alert';
import { ZdBadge } from '@pranxy/zordon-ui/badge';
import { ZdButton } from '@pranxy/zordon-ui/button';
import { ZdCard, ZdCardBody, ZdCardTitle } from '@pranxy/zordon-ui/card';
import { ZdCheckbox } from '@pranxy/zordon-ui/checkbox';
import { ZdProgress } from '@pranxy/zordon-ui/progress';
import { ZdSelect } from '@pranxy/zordon-ui/select';
import { ZdSteps, type ZdStep } from '@pranxy/zordon-ui/steps';
import { ZdTabs, type ZdTabItem } from '@pranxy/zordon-ui/tabs';
import { ZdTextInput } from '@pranxy/zordon-ui/text-input';
import { ZdToggle } from '@pranxy/zordon-ui/toggle';

import {
  categories,
  features,
  installCommand,
  plainCode,
  previewThemes,
  typedCode,
} from '../content/home.content';
import { DocsCodeBlockComponent, DocsCopyButtonComponent, DocsInlineCodeComponent } from '../ui';
import { ShowcaseStylesComponent } from './showcase-styles.component';

@Component({
  selector: 'docs-home',
  imports: [
    DocsCodeBlockComponent,
    DocsCopyButtonComponent,
    DocsInlineCodeComponent,
    RouterLink,
    ShowcaseStylesComponent,
    TitleCasePipe,
    ZdAlert,
    ZdBadge,
    ZdButton,
    ZdCard,
    ZdCardBody,
    ZdCardTitle,
    ZdCheckbox,
    ZdProgress,
    ZdSelect,
    ZdSteps,
    ZdTabs,
    ZdTextInput,
    ZdToggle,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class DocsHomeComponent {
  protected readonly installCommand = installCommand;
  protected readonly features = features;
  protected readonly plainCode = plainCode;
  protected readonly typedCode = typedCode;
  protected readonly categories = categories;

  protected readonly previewThemes = previewThemes;
  protected readonly theme = signal<(typeof previewThemes)[number]>('light');

  protected readonly tabs: readonly ZdTabItem[] = [
    { id: 'overview', label: 'Overview', content: 'Last deployed 2 hours ago' },
    { id: 'activity', label: 'Activity', content: '14 commits this week' },
    { id: 'settings', label: 'Settings', content: 'Node 24, npm' },
  ];
  protected readonly tab = signal('overview');
  protected readonly steps: readonly ZdStep[] = [
    { id: 'install', label: 'Install', state: 'complete' },
    { id: 'configure', label: 'Configure' },
    { id: 'ship', label: 'Ship' },
  ];
}
