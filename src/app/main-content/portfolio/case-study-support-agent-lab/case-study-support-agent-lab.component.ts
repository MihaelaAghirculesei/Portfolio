import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef, inject, DestroyRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslationService } from '../../../shared/services/translation.service';
import { ScrollService } from '../../../shared/services/scroll.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { LocalePathPipe } from '../../../shared/pipes/locale-path.pipe';

interface CaseStudyStat {
  value: string;
  labelKey: string;
  detailKey?: string;
}

interface CaseStudyHighlightItem {
  titleKey: string;
  bodyKey: string;
}

interface CaseStudyScreenshot {
  file: string;
  altKey: string;
}

interface CaseStudyLink {
  labelKey: string;
  href: string;
  display: string;
}

@Component({
  selector: 'app-case-study-support-agent-lab',
  imports: [RouterLink, TranslatePipe, LocalePathPipe],
  templateUrl: './case-study-support-agent-lab.component.html',
  styleUrl: '../case-study.shared.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CaseStudySupportAgentLabComponent implements OnInit {
  private readonly translateService = inject(TranslationService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly scrollService = inject(ScrollService);
  private readonly destroyRef = inject(DestroyRef);

  // No public demo: the agent runs locally with the visitor's own free Gemini key.
  protected readonly codeUrl = 'https://github.com/MihaelaAghirculesei/support-agent-lab';
  protected readonly runGuideUrl = `${this.codeUrl}#run-it-windows--powershell`;
  protected readonly screenshotsBasePath = 'assets/img/case-studies/support-agent-lab/';

  protected readonly stats: CaseStudyStat[] = [
    {
      value: '11 / 12',
      labelKey: 'caseStudySupportAgentLab.results.answersLabel',
      detailKey: 'caseStudySupportAgentLab.results.answersDetail',
    },
    { value: '0 / 15', labelKey: 'caseStudySupportAgentLab.results.inventedLabel' },
    { value: '14 / 15', labelKey: 'caseStudySupportAgentLab.results.escalationsLabel' },
    {
      value: '2.6 s',
      labelKey: 'caseStudySupportAgentLab.results.timeLabel',
      detailKey: 'caseStudySupportAgentLab.results.timeDetail',
    },
    { value: '50', labelKey: 'caseStudySupportAgentLab.results.emailsLabel' },
    { value: '8', labelKey: 'caseStudySupportAgentLab.results.versionsLabel' },
    { value: '146', labelKey: 'caseStudySupportAgentLab.results.testsLabel' },
    { value: '24', labelKey: 'caseStudySupportAgentLab.results.decisionsLabel' },
  ];

  protected readonly whatItDoesKeys: string[] = [1, 2, 3, 4, 5].map(
    (n) => `caseStudySupportAgentLab.whatItDoes.item${n}`
  );

  protected readonly highlightItems: CaseStudyHighlightItem[] = [1, 2, 3, 4, 5, 6].map((n) => ({
    titleKey: `caseStudySupportAgentLab.highlights.item${n}Title`,
    bodyKey: `caseStudySupportAgentLab.highlights.item${n}Body`,
  }));

  protected readonly learnedKeys: string[] = [1, 2, 3, 4].map(
    (n) => `caseStudySupportAgentLab.learned.item${n}`
  );

  protected readonly techStack: string[] = [
    'Python 3.12', 'uv', 'Gemini', 'google-genai', 'Tool calling', 'BM25', 'Embeddings',
    'LLM-as-a-judge', 'Streamlit', 'Altair', 'Pytest', 'Ruff', 'GitHub Actions',
  ];

  protected readonly links: CaseStudyLink[] = [
    {
      labelKey: 'caseStudySupportAgentLab.links.code',
      href: this.codeUrl,
      display: 'github.com/MihaelaAghirculesei/support-agent-lab',
    },
    {
      labelKey: 'caseStudySupportAgentLab.links.evaluation',
      href: `${this.codeUrl}/blob/main/evals/README.md`,
      display: 'evals/README.md',
    },
    {
      labelKey: 'caseStudySupportAgentLab.links.failures',
      href: `${this.codeUrl}/blob/main/docs/FAILURES.md`,
      display: 'docs/FAILURES.md',
    },
    {
      labelKey: 'caseStudySupportAgentLab.links.decisions',
      href: `${this.codeUrl}/blob/main/docs/DECISIONS.md`,
      display: 'docs/DECISIONS.md',
    },
  ];

  protected readonly screenshots: CaseStudyScreenshot[] = [
    { file: '01-answered-order.webp', altKey: 'caseStudySupportAgentLab.screenshots.answeredOrder' },
    { file: '02-escalated-complaint.webp', altKey: 'caseStudySupportAgentLab.screenshots.escalatedComplaint' },
    { file: '03-test-set-results.webp', altKey: 'caseStudySupportAgentLab.screenshots.testSetResults' },
    { file: '04-invented-information.webp', altKey: 'caseStudySupportAgentLab.screenshots.inventedInformation' },
  ];

  constructor() {
    this.translateService.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.cdr.markForCheck());
  }

  ngOnInit(): void {
    this.scrollService.scrollToTop();
  }

  screenshotSrc(file: string): string {
    return this.screenshotsBasePath + file;
  }
}
