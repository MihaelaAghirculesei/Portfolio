import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { TranslationService } from '../../shared/services/translation.service';
import { PortfolioComponent } from './portfolio.component';
import { PlatformService } from '../../shared/services/platform.service';
import { Component, ElementRef, PLATFORM_ID } from '@angular/core';
import { PortfolioOverlayService } from './services/portfolio-overlay.service';
import { ProjectDataService } from './services/project-data.service';
import { NavigationService } from '../../shared/services/navigation.service';

@Component({ selector: 'app-stub-projects-target', template: '', standalone: true })
class StubProjectsRouteComponent {
}

describe('PortfolioComponent', () => {
  let component: PortfolioComponent;
  let fixture: ComponentFixture<PortfolioComponent>;
  let platformService: PlatformService;
  let translateService: TranslationService;
  let overlayService: PortfolioOverlayService;
  let projectDataService: ProjectDataService;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PortfolioComponent],
      providers: [
        PlatformService,
        { provide: PLATFORM_ID, useValue: 'browser' },
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PortfolioComponent);
    component = fixture.componentInstance;
    platformService = TestBed.inject(PlatformService);
    translateService = TestBed.inject(TranslationService);
    overlayService = fixture.debugElement.injector.get(PortfolioOverlayService);
    projectDataService = TestBed.inject(ProjectDataService);
    router = TestBed.inject(Router);

    // Mock projectsTable ViewChild
    component.projectsTable = {
      nativeElement: {
        getBoundingClientRect: () => ({ top: 100, left: 0, width: 800, height: 600 })
      }
    } as ElementRef;

    fixture.detectChanges();
  });

  describe('Component Creation', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize with default values', () => {
      expect(component.activeProjectId).toBeNull();
      expect(component.selectedProject).toBeNull();
      expect(component.selectedIndex).toBe(0);
      expect(component.hoverPosition).toBeNull();
    });

    it('should have 6 featured projects on the home page (the seven secondary projects excluded)', () => {
      expect(component.projects).toBeDefined();
      expect(component.projects.length).toBe(6);
      expect(component.projects.some((p) => p.name === 'Birthday Reminder Pro')).toBe(false);
      expect(component.projects.some((p) => p.name === 'Intelligent Family Calendar')).toBe(false);
      expect(component.projects.some((p) => p.name === 'SecureNotes Lab')).toBe(false);
      expect(component.projects.some((p) => p.name === 'Todo Platform API')).toBe(false);
      expect(component.projects.some((p) => p.name === 'Join')).toBe(false);
      expect(component.projects.some((p) => p.name === 'Pokédex')).toBe(false);
      expect(component.projects.some((p) => p.name === 'El Pollo Loco')).toBe(false);
    });

    it('should have correct project data structure', () => {
      const project = component.projects[1];
      expect(project.name).toBeDefined();
      expect(project.technologies).toBeDefined();
      expect(project.previewImg).toBeDefined();
      expect(project.githubUrl).toBeDefined();
      expect(project.liveUrl).toBeDefined();
    });

    it('should allow a project without a public GitHub repo (private/available on request)', () => {
      const project = component.projects[3];
      expect(project.name).toBe('Alina Moments Photography');
      expect(project.githubUrl).toBeUndefined();
      expect(project.liveUrl).toBeDefined();
    });
  });

  describe('Case study links', () => {
    it('should render a crawlable link to every case study outside the modal', () => {
      const links = Array.from(
        fixture.nativeElement.querySelectorAll('.case-study-links a') as NodeListOf<HTMLAnchorElement>
      ).map((a) => a.getAttribute('href'));
      expect(links).toEqual([
        '/case-study/dineos',
        '/case-study/normeon',
        '/case-study/support-agent-lab',
        '/case-study/alina-moments',
        '/case-study/bfsg-scanner',
        '/case-study/charge-hub',
        '/case-study/birthday-reminder',
      ]);
    });
  });

  describe('toggleShowAll', () => {
    it('should expand to all projects in place, without navigating', () => {
      const event = new MouseEvent('click');
      vi.spyOn(event, 'preventDefault').mockImplementation(() => undefined);

      component.toggleShowAll(event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(component.showAll).toBe(true);
      expect(component.projects.length).toBe(projectDataService.projects.length);
      expect(component.projects.some((p) => p.name === 'Join')).toBe(true);
    });

    it('should collapse back to the featured projects on a second toggle', () => {
      const event = new MouseEvent('click');

      component.toggleShowAll(event);
      component.toggleShowAll(event);

      expect(component.showAll).toBe(false);
      expect(component.projects.length).toBe(6);
    });

    it('should swap the "view all" link to "back to featured" in place, without a route change', () => {
      vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
      const link: HTMLAnchorElement = fixture.nativeElement.querySelector('.view-all-wrapper a');
      expect(link.textContent?.trim()).toBe('View all projects');

      link.click();
      fixture.detectChanges();

      expect(router.navigateByUrl).not.toHaveBeenCalled();
      expect(component.showAll).toBe(true);
      const updatedLink: HTMLAnchorElement = fixture.nativeElement.querySelector('.view-all-wrapper a');
      expect(updatedLink.textContent?.trim()).toBe('Back to featured projects');
    });
  });

  describe('Project Overlay Management', () => {
    it('should open project overlay', () => {
      const project = component.projects[0];
      vi.spyOn(platformService, 'disableScroll').mockImplementation(() => undefined);

      component.openProjectOverlay(project, 0);

      expect(component.selectedProject).toBe(project);
      expect(component.selectedIndex).toBe(0);
      expect(platformService.disableScroll).toHaveBeenCalled();
    });

    it('should close overlay', () => {
      vi.spyOn(platformService, 'enableScroll').mockImplementation(() => undefined);
      component.selectedProject = component.projects[0];

      component.closeOverlay();

      expect(component.selectedProject).toBeNull();
      expect(platformService.enableScroll).toHaveBeenCalled();
    });

    it('should hide header when opening overlay', () => {
      const mockHeader = document.createElement('header');
      mockHeader.style.display = 'block';
      document.body.appendChild(mockHeader);

      component.openProjectOverlay(component.projects[0], 0);

      expect(mockHeader.style.display).toBe('none');

      document.body.removeChild(mockHeader);
    });

    it('should restore header display when closing overlay', () => {
      const mockHeader = document.createElement('header');
      mockHeader.style.display = 'block';
      document.body.appendChild(mockHeader);

      component.openProjectOverlay(component.projects[0], 0);
      component.closeOverlay();

      expect(mockHeader.style.display).toBe('block');

      document.body.removeChild(mockHeader);
    });

    it('should check orientation when opening overlay', () => {
      vi.spyOn(component as any, 'checkOrientation').mockImplementation(() => undefined);

      component.openProjectOverlay(component.projects[0], 0);

      expect(component['checkOrientation']).toHaveBeenCalled();
    });
  });

  describe('Project Navigation', () => {
    it('should navigate to next project', () => {
      component.selectedProject = component.projects[0];
      component.selectedIndex = 0;

      component.nextProject();

      expect(component.selectedIndex).toBe(1);
      expect(component.selectedProject).toBe(component.projects[1]);
    });

    it('should wrap to first project when at end', () => {
      const lastIndex = component.projects.length - 1;
      component.selectedIndex = lastIndex;
      component.selectedProject = component.projects[lastIndex];

      component.nextProject();

      expect(component.selectedIndex).toBe(0);
      expect(component.selectedProject).toBe(component.projects[0]);
    });

    it('should reset descriptionEl scrollTop when element is present', () => {
      const fakeEl = { nativeElement: { scrollTop: 99 } } as any;
      component.descriptionEl = fakeEl;
      component.selectedIndex = 0;

      component.nextProject();

      expect(fakeEl.nativeElement.scrollTop).toBe(0);
    });

    it('should navigate to previous project', () => {
      component.selectedIndex = 1;
      component.selectedProject = component.projects[1];

      component.previousProject();

      expect(component.selectedIndex).toBe(0);
      expect(component.selectedProject).toBe(component.projects[0]);
    });

    it('should wrap to last project when at start', () => {
      const lastIndex = component.projects.length - 1;
      component.selectedIndex = 0;
      component.selectedProject = component.projects[0];

      component.previousProject();

      expect(component.selectedIndex).toBe(lastIndex);
      expect(component.selectedProject).toBe(component.projects[lastIndex]);
    });
  });

  describe('goToFeaturedProjects', () => {
    it('should prevent default navigation and scroll to the projects section', () => {
      const navigationService = TestBed.inject(NavigationService);
      vi.spyOn(navigationService, 'scrollToSection').mockImplementation(() => undefined);
      const event = new MouseEvent('click');
      vi.spyOn(event, 'preventDefault').mockImplementation(() => undefined);

      component.goToFeaturedProjects(event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(navigationService.scrollToSection).toHaveBeenCalledWith('projects');
    });
  });

  describe('Active Project Management', () => {
    it('should set active project on hover', async () => {
      vi.useFakeTimers();
      const mockDiv = document.createElement('div');
      mockDiv.getBoundingClientRect = () => ({
        top: 150,
        left: 0,
        height: 50,
        width: 800,
        bottom: 200,
        right: 800,
        x: 0,
        y: 150,
        toJSON: () => ({})
      });

      const mockEvent = new MouseEvent('mouseenter');
      Object.defineProperty(mockEvent, 'currentTarget', {
        value: mockDiv,
        writable: false,
      });

      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1920
      });

      component.setActiveProject(0, mockEvent);
      await vi.advanceTimersByTimeAsync(0);

      expect(component.activeProjectId).toBe(0);
      expect(component.activePreview).toBe(component.projects[0].previewImg);
    });

    it('should not set active project on mobile', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 400
      });

      const mockEvent = new MouseEvent('mouseenter');
      component.setActiveProject(0, mockEvent);

      expect(component.activeProjectId).toBeNull();
    });

    it('should clear active project', () => {
      component.activeProjectId = 0;
      component.hoverPosition = 100;
      component.activePreview = 'test.png';

      component.clearActiveProject();

      expect(component.activeProjectId).toBeNull();
      expect(component.hoverPosition).toBeNull();
      expect(component.activePreview).toBe('');
    });
  });

  describe('Touch Event Handling', () => {
    it('should handle touch start', async () => {
      vi.useFakeTimers();
      const mockDiv = document.createElement('div');
      mockDiv.getBoundingClientRect = () => ({
        top: 150,
        left: 0,
        height: 50,
        width: 800,
        bottom: 200,
        right: 800,
        x: 0,
        y: 150,
        toJSON: () => ({})
      });

      const mockTouch = { clientX: 100, clientY: 100 };
      const touchEvent = {
        touches: [mockTouch],
        currentTarget: mockDiv
      } as any;

      component.handleTouchStart(touchEvent, 0);
      await vi.advanceTimersByTimeAsync(0);

      expect(component.activeProjectId).toBe(0);
    });

    it('should handle touch end and open overlay if not moved', () => {
      component['touchMoved'] = false;
      vi.spyOn(component, 'openProjectOverlay').mockImplementation(() => undefined);

      const touchEvent = {} as any;

      component.handleTouchEnd(touchEvent, 0);

      expect(component.openProjectOverlay).toHaveBeenCalledWith(component.projects[0], 0);
    });

    it('should not open overlay if touch moved', () => {
      component['touchMoved'] = true;
      vi.spyOn(component, 'openProjectOverlay').mockImplementation(() => undefined);

      const touchEvent = {
        preventDefault: vi.fn()
      } as any;

      component.handleTouchEnd(touchEvent, 0);

      expect(component.openProjectOverlay).not.toHaveBeenCalled();
    });
  });

  describe('Keyboard Navigation', () => {
    it('should close overlay on escape key', () => {
      component.selectedProject = component.projects[0];
      vi.spyOn(component, 'closeOverlay').mockImplementation(() => undefined);

      component.onEscapeKey();

      expect(component.closeOverlay).toHaveBeenCalled();
    });

    it('should not close overlay if no overlay is open', () => {
      component.selectedProject = null;
      vi.spyOn(component, 'closeOverlay').mockImplementation(() => undefined);

      component.onEscapeKey();

      expect(component.closeOverlay).not.toHaveBeenCalled();
    });
  });

  describe('Orientation Detection', () => {
    it('should detect landscape orientation', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1920
      });
      Object.defineProperty(window, 'innerHeight', {
        writable: true,
        configurable: true,
        value: 1080
      });

      component['checkOrientation']();

      expect(component.isLandscape).toBe(true);
    });

    it('should detect portrait orientation', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 768
      });
      Object.defineProperty(window, 'innerHeight', {
        writable: true,
        configurable: true,
        value: 1024
      });

      component['checkOrientation']();

      expect(component.isLandscape).toBe(false);
    });
  });

  describe('Helper Methods', () => {
    it('should get project screenshot alt text', () => {
      const alt = component.getProjectScreenshotAlt(0);
      expect(alt).toBe('DineOS screenshot');
    });

    it('should return default alt text for null index', () => {
      const alt = component.getProjectScreenshotAlt(null);
      expect(alt).toBe('Project screenshot');
    });

    it('should return default alt text for invalid index', () => {
      const alt = component.getProjectScreenshotAlt(999);
      expect(alt).toBe('Project screenshot');
    });

    it('should check if technology has icon', () => {
      expect(component.hasTechIcon('Angular')).toBe(true);
      expect(component.hasTechIcon('TypeScript')).toBe(true);
      expect(component.hasTechIcon('Upstash Redis')).toBe(true);
      expect(component.hasTechIcon('UnknownTech')).toBe(false);
    });

    it('should get tech icon path', () => {
      expect(component.getTechIconPath('Angular')).toBe('assets/img/projects/icons/angular.svg');
      expect(component.getTechIconPath('Firebase')).toBe('assets/img/projects/icons/firebase.svg');
      expect(component.getTechIconPath('UnknownTech')).toBeNull();
    });

    it('should get project short description with translation', () => {
      vi.spyOn(translateService, 'instant').mockReturnValue('Test description');
      const joinProject = projectDataService.projects.find(p => p.name === 'Join')!;

      const desc = component.getProjectShortDescription(joinProject);

      expect(translateService.instant).toHaveBeenCalledWith('projects.join.shortDescription');
      expect(desc).toBe('Test description');
    });

    it('should get project description with translation', () => {
      vi.spyOn(translateService, 'instant').mockReturnValue('Test description');
      const joinProject = projectDataService.projects.find(p => p.name === 'Join')!;

      const desc = component.getProjectDescription(joinProject);

      expect(translateService.instant).toHaveBeenCalledWith('projects.join.description');
      expect(desc).toBe('Test description');
    });

    it('should return default description for unknown project', () => {
      const unknownProject = {
        id: '', name: 'Unknown', technologies: [],
        previewImg: '', description: 'Default desc',
        githubUrl: '', liveUrl: '',
      };

      const desc = component.getProjectDescription(unknownProject);

      expect(desc).toBe('Default desc');
    });

    it('should return empty string when unknown project has no description', () => {
      const unknownProject = { name: 'Unknown', technologies: [], previewImg: '', githubUrl: '', liveUrl: '' };

      const desc = component.getProjectDescription(unknownProject as any);

      expect(desc).toBe('');
    });
  });

  describe('DineOS Project', () => {
    const findProject = () => component.projects.find((p) => p.name === 'DineOS')!;

    it('should be the first featured project', () => {
      expect(component.projects[0].name).toBe('DineOS');
    });

    it('should be a personal project with a private repo, the guest demo and a case study', () => {
      const project = findProject();
      expect(project.isPersonal).toBe(true);
      expect(project.githubUrl).toBeUndefined();
      expect(project.liveUrl).toMatch(/^https:\/\/dineos-frontend-staging-aghirculesei\.onrender\.com\/menu\//);
      expect(project.caseStudyRoute).toBe('case-study/dineos');
    });

    it('should explain that the source code is available on request', () => {
      component.openProjectOverlay(findProject(), 0);
      fixture.detectChanges();

      const notices: string[] = Array.from(
        fixture.nativeElement.querySelectorAll('.not-live-notice') as NodeListOf<HTMLElement>
      ).map((el) => el.textContent?.trim() ?? '');
      expect(notices).toContain(translateService.instant('portfolio.sourceOnRequest'));
      expect(notices).not.toContain(translateService.instant('portfolio.notLiveYet'));
    });

    it('should get translations for its descriptions', () => {
      vi.spyOn(translateService, 'instant').mockReturnValue('DineOS text');

      component.getProjectDescription(findProject());
      component.getProjectShortDescription(findProject());

      expect(translateService.instant).toHaveBeenCalledWith('projects.dineos.description');
      expect(translateService.instant).toHaveBeenCalledWith('projects.dineos.shortDescription');
    });
  });

  describe('Normeon Project', () => {
    const findProject = () => component.projects.find((p) => p.name === 'Normeon')!;

    it('should be the second featured project', () => {
      expect(component.projects[1].name).toBe('Normeon');
    });

    it('should be a personal project with a public repo and the live demo', () => {
      const project = findProject();
      expect(project.isPersonal).toBe(true);
      expect(project.githubUrl).toBe('https://github.com/MihaelaAghirculesei/normeon-german-technical-rag');
      expect(project.liveUrl).toBe('https://normeon.onrender.com');
    });

    it('should get translations for its descriptions', () => {
      vi.spyOn(translateService, 'instant').mockReturnValue('Normeon text');

      component.getProjectDescription(findProject());
      component.getProjectShortDescription(findProject());

      expect(translateService.instant).toHaveBeenCalledWith('projects.normeon.description');
      expect(translateService.instant).toHaveBeenCalledWith('projects.normeon.shortDescription');
    });
  });

  describe('Support Agent Lab Project', () => {
    const findProject = () => component.projects.find((p) => p.name === 'Support Agent Lab')!;

    it('should be the third featured project, right after Normeon', () => {
      expect(component.projects[2].name).toBe('Support Agent Lab');
    });

    it('should be a local-only personal project with a public repo and no live URL', () => {
      const project = findProject();
      expect(project.isPersonal).toBe(true);
      expect(project.localOnly).toBe(true);
      expect(project.githubUrl).toBe('https://github.com/MihaelaAghirculesei/support-agent-lab');
      expect(project.liveUrl).toBeUndefined();
    });

    it('should explain why there is no live demo instead of the "in development" notice', () => {
      component.openProjectOverlay(findProject(), 2);
      fixture.detectChanges();

      const notices: string[] = Array.from(
        fixture.nativeElement.querySelectorAll('.not-live-notice') as NodeListOf<HTMLElement>
      ).map((el) => el.textContent?.trim() ?? '');
      expect(notices).toContain(translateService.instant('portfolio.localOnly'));
      expect(notices).not.toContain(translateService.instant('portfolio.notLiveYet'));
    });

    it('should get translations for its descriptions', () => {
      vi.spyOn(translateService, 'instant').mockReturnValue('Support Agent Lab text');

      component.getProjectDescription(findProject());
      component.getProjectShortDescription(findProject());

      expect(translateService.instant).toHaveBeenCalledWith('projects.supportAgentLab.description');
      expect(translateService.instant).toHaveBeenCalledWith('projects.supportAgentLab.shortDescription');
    });
  });

  describe('Birthday Reminder Pro Project', () => {
    const findProject = () => projectDataService.projects.find((p) => p.name === 'Birthday Reminder Pro')!;

    it('should be listed under all projects, first after the featured ones', () => {
      expect(findProject().featured).toBe(false);
      expect(component.projects.some((p) => p.name === 'Birthday Reminder Pro')).toBe(false);
      component.toggleShowAll(new MouseEvent('click'));
      expect(component.projects[6].name).toBe('Birthday Reminder Pro');
    });

    it('should keep its case study link on the home page', () => {
      expect(findProject().caseStudyRoute).toBe('case-study/birthday-reminder');
    });
  });

  describe('Intelligent Family Calendar Project', () => {
    const findProject = () => projectDataService.projects.find((p) => p.name === 'Intelligent Family Calendar')!;

    it('should be listed under all projects, right after Birthday Reminder Pro', () => {
      expect(findProject().featured).toBe(false);
      expect(component.projects.some((p) => p.name === 'Intelligent Family Calendar')).toBe(false);
      component.toggleShowAll(new MouseEvent('click'));
      expect(component.projects[7].name).toBe('Intelligent Family Calendar');
    });

    it('should be a personal project with a public repo and the GitHub Pages demo', () => {
      const project = findProject();
      expect(project.isPersonal).toBe(true);
      expect(project.githubUrl).toBe('https://github.com/MihaelaAghirculesei/intelligent-family-calendar');
      expect(project.liveUrl).toBe('https://mihaelaaghirculesei.github.io/intelligent-family-calendar/');
    });

    it('should get translations for its descriptions', () => {
      vi.spyOn(translateService, 'instant').mockReturnValue('Family calendar');

      component.getProjectDescription(findProject());
      component.getProjectShortDescription(findProject());

      expect(translateService.instant).toHaveBeenCalledWith('projects.familyCalendar.description');
      expect(translateService.instant).toHaveBeenCalledWith('projects.familyCalendar.shortDescription');
    });
  });

  describe('Todo Platform API Project', () => {
    const findTodo = () => projectDataService.projects.find((p) => p.name === 'Todo Platform API')!;

    it('should be listed under all projects instead of the home page', () => {
      expect(findTodo().featured).toBe(false);
      expect(component.projects.some((p) => p.name === 'Todo Platform API')).toBe(false);
    });

    it('should not have inProgress flag set', () => {
      expect(findTodo().inProgress).toBeFalsy();
    });

    it('should have isTeam flag set to true', () => {
      expect(findTodo().isTeam).toBe(true);
    });

    it('should get translation for Todo Platform API description', () => {
      vi.spyOn(translateService, 'instant').mockReturnValue('Todo API description');
      const todoProject = findTodo();

      const desc = component.getProjectDescription(todoProject);

      expect(translateService.instant).toHaveBeenCalledWith('projects.todoApi.description');
      expect(desc).toBe('Todo API description');
    });

    it('should get translation for Todo Platform API short description', () => {
      vi.spyOn(translateService, 'instant').mockReturnValue('Todo API short desc');
      const todoProject = findTodo();

      const desc = component.getProjectShortDescription(todoProject);

      expect(translateService.instant).toHaveBeenCalledWith('projects.todoApi.shortDescription');
      expect(desc).toBe('Todo API short desc');
    });

    it('should return correct screenshot alt for Todo Platform API', () => {
      component.toggleShowAll(new MouseEvent('click'));
      const index = component.projects.findIndex((p) => p.name === 'Todo Platform API');

      expect(component.getProjectScreenshotAlt(index)).toBe('Todo Platform API screenshot');
    });

    it('should have icons for Python 3.11 and FastAPI', () => {
      expect(component.hasTechIcon('Python 3.11')).toBe(true);
      expect(component.hasTechIcon('FastAPI')).toBe(true);
    });
  });

  describe('SecureNotes Lab Project', () => {
    const findProject = () => projectDataService.projects.find((p) => p.name === 'SecureNotes Lab')!;

    it('should be listed under all projects, right after Intelligent Family Calendar', () => {
      expect(findProject().featured).toBe(false);
      component.toggleShowAll(new MouseEvent('click'));
      expect(component.projects[8].name).toBe('SecureNotes Lab');
    });

    it('should be local-only, with a public repo and no live URL', () => {
      const project = findProject();
      expect(project.localOnly).toBe(true);
      expect(project.githubUrl).toBeDefined();
      expect(project.liveUrl).toBeUndefined();
    });

    it('should get translations for its descriptions', () => {
      vi.spyOn(translateService, 'instant').mockReturnValue('SecureNotes Lab text');
      const project = findProject();

      component.getProjectDescription(project);
      component.getProjectShortDescription(project);

      expect(translateService.instant).toHaveBeenCalledWith('projects.secureNotesLab.description');
      expect(translateService.instant).toHaveBeenCalledWith('projects.secureNotesLab.shortDescription');
    });

    it('should have icons for Python and Flask', () => {
      expect(component.hasTechIcon('Python')).toBe(true);
      expect(component.hasTechIcon('Flask')).toBe(true);
    });

    it('should explain why there is no live demo instead of the "in development" notice', () => {
      component.toggleShowAll(new MouseEvent('click'));
      component.openProjectOverlay(findProject(), 8);
      fixture.detectChanges();

      const notices: string[] = Array.from(
        fixture.nativeElement.querySelectorAll('.not-live-notice') as NodeListOf<HTMLElement>
      ).map((el) => el.textContent?.trim() ?? '');
      expect(notices).toContain(translateService.instant('portfolio.localOnly'));
      expect(notices).not.toContain(translateService.instant('portfolio.notLiveYet'));
    });
  });

  describe('Lifecycle Hooks', () => {
    it('should add touch event listener on init', () => {
      vi.spyOn(document, 'addEventListener').mockImplementation(() => undefined);

      component.ngOnInit();

      expect(document.addEventListener).toHaveBeenCalledWith('touchmove', expect.any(Function), { passive: true });
    });

    it('should remove touch event listener on destroy', () => {
      vi.spyOn(document, 'removeEventListener').mockImplementation(() => undefined);
      vi.spyOn(platformService, 'enableScroll').mockImplementation(() => undefined);

      component.ngOnDestroy();

      expect(document.removeEventListener).toHaveBeenCalledWith('touchmove', expect.any(Function));
      expect(platformService.enableScroll).toHaveBeenCalled();
    });

    it('should cancel pending animation frame on destroy when one is pending', () => {
      vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);
      component['pendingRafId'] = 42;

      component.ngOnDestroy();

      expect(window.cancelAnimationFrame).toHaveBeenCalledWith(42);
    });
  });

  describe('HostListener resize and orientationchange', () => {
    it('should call checkOrientation on window resize', () => {
      vi.spyOn(component as any, 'checkOrientation').mockImplementation(() => undefined);
      component.onResize();
      expect(component['checkOrientation']).toHaveBeenCalled();
    });

    it('should call checkOrientation on orientationchange', () => {
      vi.spyOn(component as any, 'checkOrientation').mockImplementation(() => undefined);
      component.onOrientationChange();
      expect(component['checkOrientation']).toHaveBeenCalled();
    });
  });

  describe('setActiveProject - small preview and missing offsetConfig', () => {
    let mockDiv: HTMLElement;
    let mockEvent: MouseEvent;

    beforeEach(() => {
      mockDiv = document.createElement('div');
      mockDiv.getBoundingClientRect = () => ({
        top: 150, left: 0, height: 50, width: 800,
        bottom: 200, right: 800, x: 0, y: 150, toJSON: () => ({})
      });
      mockEvent = new MouseEvent('mouseenter');
      Object.defineProperty(mockEvent, 'currentTarget', { value: mockDiv, writable: false });
    });

    it('should use SMALL_PREVIEW offset when innerWidth is small', async () => {
      vi.useFakeTimers();
      Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 700 });

      component.setActiveProject(0, mockEvent);
      await vi.advanceTimersByTimeAsync(16);

      expect(component.hoverPosition).not.toBeNull();
      Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1920 });
    });

    it('should use base position when offsetConfig is missing', async () => {
      vi.useFakeTimers();
      Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1920 });

      const original = projectDataService.projects;
      projectDataService.projects = [
        ...original,
        { id: 'noOffset', name: 'NoOffset', technologies: [], previewImg: '', githubUrl: '', liveUrl: '' }
      ];

      // Birthday Reminder Pro, Family Calendar, SecureNotes Lab, Todo API, Join, Pokédex and El Pollo Loco are
      // filtered out of the featured
      // (home) list, so the appended item lands right after the featured
      // projects, at the end of the list.
      const appendedIndex = component.projects.length - 1;
      component.setActiveProject(appendedIndex, mockEvent);
      await vi.advanceTimersByTimeAsync(16);

      expect(component.hoverPosition).not.toBeNull();
      projectDataService.projects = original;
    });
  });

  describe('handleTouchStart early return', () => {
    it('should return early when event has no touches', () => {
      const emptyTouchEvent = { touches: { length: 0 } } as unknown as TouchEvent;
      const initialX = component['touchStartX'];

      component.handleTouchStart(emptyTouchEvent, 0);

      expect(component['touchStartX']).toBe(initialX);
    });
  });

  describe('onTouchMove private method', () => {
    it('should return early when event has no touches', () => {
      const emptyTouchEvent = { touches: { length: 0 } } as unknown as TouchEvent;
      const initialMoved = component['touchMoved'];

      component['onTouchMove'](emptyTouchEvent);

      expect(component['touchMoved']).toBe(initialMoved);
    });

    it('should set touchMoved when deltaX exceeds threshold', () => {
      component['touchStartX'] = 0;
      component['touchStartY'] = 0;
      const moveEvent = {
        touches: [{ clientX: 100, clientY: 0 }],
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        preventDefault: () => { }
      } as any;

      component['onTouchMove'](moveEvent);

      expect(component['touchMoved']).toBe(true);
    });

    it('should set touchMoved when only deltaY exceeds threshold', () => {
      component['touchStartX'] = 0;
      component['touchStartY'] = 0;
      const moveEvent = {
        touches: [{ clientX: 0, clientY: 100 }],
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        preventDefault: () => { }
      } as any;

      component['onTouchMove'](moveEvent);

      expect(component['touchMoved']).toBe(true);
    });
  });

  describe('openProjectOverlay edge cases', () => {
    it('should use "block" fallback when headerElement has no display style', async () => {
      vi.useFakeTimers();
      const header = document.createElement('header');
      header.style.display = '';
      document.body.appendChild(header);
      vi.spyOn(document, 'querySelector').mockImplementation((selector: string) => {
        if (selector === 'header') {
          return header;
        }
        return null;
      });

      component.openProjectOverlay(component.projects[0], 0);
      await vi.advanceTimersByTimeAsync(200);

      expect(overlayService['originalHeaderDisplay']).toBe('block');
      document.body.removeChild(header);
    });

    it('should focus modal when .project-modal is found', async () => {
      vi.useFakeTimers();
      const modal = document.createElement('div');
      modal.classList.add('project-modal');
      document.body.appendChild(modal);
      vi.spyOn(modal, 'focus').mockImplementation(() => undefined);
      vi.spyOn(document, 'querySelector').mockImplementation((selector: string) => {
        if (selector === 'header') {
          return null;
        }
        if (selector === '.project-modal') {
          return modal;
        }
        return null;
      });

      component.openProjectOverlay(component.projects[0], 0);
      await vi.advanceTimersByTimeAsync(200);

      expect(modal.focus).toHaveBeenCalled();
      document.body.removeChild(modal);
    });
  });

  describe('getProjectScreenshotAlt fallback', () => {
    it('should return "Project screenshot" when project name is empty', () => {
      const origProjects = projectDataService.projects;
      projectDataService.projects = [{ id: '', name: '', technologies: [], previewImg: '', githubUrl: '', liveUrl: '' }];

      const alt = component.getProjectScreenshotAlt(0);

      expect(alt).toBe('Project screenshot');
      projectDataService.projects = origProjects;
    });
  });

  describe('getProjectTranslation shortDescription fallback', () => {
    it('should call translate.instant for unknown project shortDescription', () => {
      vi.spyOn(translateService, 'instant').mockReturnValue('default short');
      const unknownProject = { name: 'Unknown', technologies: [], previewImg: '', description: 'desc', githubUrl: '', liveUrl: '' };

      const result = component.getProjectShortDescription(unknownProject as any);

      expect(translateService.instant).toHaveBeenCalledWith('projects.default.shortDescription');
      expect(result).toBe('default short');
    });
  });

  describe('RequestAnimationFrame Throttling', () => {
    it('should prevent multiple simultaneous setActiveProject calls', async () => {
      vi.useFakeTimers();
      const mockDiv = document.createElement('div');
      mockDiv.getBoundingClientRect = () => ({
        top: 150,
        left: 0,
        height: 50,
        width: 800,
        bottom: 200,
        right: 800,
        x: 0,
        y: 150,
        toJSON: () => ({})
      });

      const mockEvent = new MouseEvent('mouseenter');
      Object.defineProperty(mockEvent, 'currentTarget', {
        value: mockDiv,
        writable: false,
      });

      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1920
      });

      component.setActiveProject(0, mockEvent);

      // Set pendingRafId to non-null to simulate ongoing animation frame
      component['pendingRafId'] = 1;
      const initialProjectId = component.activeProjectId;

      component.setActiveProject(1, mockEvent);

      // Should return early due to rafPending flag
      expect(component.activeProjectId).toBe(initialProjectId);
    });
  });

  describe('on the /projects page', () => {
    let projFixture: ComponentFixture<PortfolioComponent>;
    let projComponent: PortfolioComponent;

    beforeEach(async () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [PortfolioComponent],
        providers: [
          PlatformService,
          { provide: PLATFORM_ID, useValue: 'browser' },
          provideRouter([{ path: 'projects', component: StubProjectsRouteComponent }]),
        ],
      }).compileComponents();

      await TestBed.inject(Router).navigateByUrl('/projects');

      projFixture = TestBed.createComponent(PortfolioComponent);
      projComponent = projFixture.componentInstance;
      projComponent.projectsTable = {
        nativeElement: {
          getBoundingClientRect: () => ({ top: 100, left: 0, width: 800, height: 600 })
        }
      } as ElementRef;

      projFixture.detectChanges();
    });

    it('should show all 13 projects including El Pollo Loco', () => {
      expect(projComponent['isProjectsPage']).toBe(true);
      expect(projComponent.projects.length).toBe(13);
      expect(projComponent.projects.some((p) => p.name === 'El Pollo Loco')).toBe(true);
    });

    it('should render a link back to the featured projects instead of "view all"', () => {
      const link: HTMLAnchorElement = projFixture.nativeElement.querySelector('.view-all-wrapper a');

      expect(link.textContent?.trim()).toBe('Back to featured projects');
      expect(link.getAttribute('data-text')).toBe('Back to featured projects');
    });
  });
});
