import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslationService } from '../../../shared/services/translation.service';
import { ScrollService } from '../../../shared/services/scroll.service';
import { CaseStudySupportAgentLabComponent } from './case-study-support-agent-lab.component';

describe('CaseStudySupportAgentLabComponent', () => {
  let component: CaseStudySupportAgentLabComponent;
  let fixture: ComponentFixture<CaseStudySupportAgentLabComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CaseStudySupportAgentLabComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CaseStudySupportAgentLabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should scroll to top on init', () => {
    const scrollService = TestBed.inject(ScrollService);
    const scrollSpy = vi.spyOn(scrollService, 'scrollToTop').mockImplementation(() => undefined);

    component.ngOnInit();

    expect(scrollSpy).toHaveBeenCalled();
  });

  it('should mark for check when language changes', () => {
    const translateService = TestBed.inject(TranslationService);
    expect(() => {
      translateService.use('de');
      fixture.detectChanges();
    }).not.toThrow();
  });

  it('should build screenshot paths under the case-studies assets folder', () => {
    expect(component.screenshotSrc('01-answered-order.webp')).toBe(
      'assets/img/case-studies/support-agent-lab/01-answered-order.webp'
    );
  });

  it('should render 8 result stat tiles', () => {
    const tiles = fixture.nativeElement.querySelectorAll('.cs-stat-tile');
    expect(tiles.length).toBe(8);
  });

  it('should render 5 "what it does" steps', () => {
    const items = fixture.nativeElement.querySelectorAll('.cs-steps-list > li');
    expect(items.length).toBe(5);
  });

  it('should render 6 technical highlights', () => {
    const items = fixture.nativeElement.querySelectorAll('.cs-engineering-list > li');
    expect(items.length).toBe(6);
  });

  it('should render 4 "what I learned" bullets', () => {
    const items = fixture.nativeElement.querySelectorAll('.cs-honest-list > li');
    expect(items.length).toBe(4);
  });

  it('should render 4 external links, all to the public repository', () => {
    const links: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('.cs-link-list a'));
    expect(links.length).toBe(4);
    for (const link of links) {
      const url = new URL(link.getAttribute('href')!);
      expect(url.host).toBe('github.com');
      expect(url.pathname.startsWith('/MihaelaAghirculesei/support-agent-lab')).toBe(true);
    }
  });

  it('should render the hero title from translations', () => {
    const title = fixture.nativeElement.querySelector('#case-study-title');
    expect(title.textContent).toContain('Support Agent Lab');
  });

  it('should link the local run guide from the hero, since there is no public demo', () => {
    const link = fixture.nativeElement.querySelector('.cs-meta a');
    expect(link.getAttribute('href')).toBe(
      'https://github.com/MihaelaAghirculesei/support-agent-lab#run-it-windows--powershell'
    );
  });

  it('should not offer a live demo button in the footer', () => {
    const buttons = fixture.nativeElement.querySelectorAll('.cs-footer-actions a');
    expect(buttons.length).toBe(2);
  });

  it('should render a back link to /projects', () => {
    const link = fixture.nativeElement.querySelector('a.back-link');
    expect(link.getAttribute('href')).toBe('/projects');
  });

  it('should render one screenshot image per configured screenshot', () => {
    const images = fixture.nativeElement.querySelectorAll('.cs-screenshot-item img');
    expect(images.length).toBe(4);
  });
});
