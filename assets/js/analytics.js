(() => {
  'use strict';

  const config = {
    enabled: false,
    provider: 'none',
    schemaVersion: 1,
    portfolioVersion: 'v1',
    environment: 'production',
    measurementId: null,
  };

  const projectIds = new Set([
    'custom_pos',
    'barangay_assistance',
    'custom_pos_api',
    'loan_quote_calculator',
    'poiesis',
    'tor_web_app',
  ]);
  const sourceProjects = new Set(['custom_pos_api', 'loan_quote_calculator', 'poiesis']);
  const projectPlacements = new Set(['project_card', 'project_details']);
  const resumePlacements = new Set(['header', 'hero', 'experience']);
  const contactPlacements = new Set(['contact_icon', 'contact_email']);
  const initialized = Symbol.for('portfolio.analytics.initialized');


  const goatCounterEndpoints = {
    production: 'https://jm-portfolio.goatcounter.com/count',
    test: 'https://jm-portfolio-test.goatcounter.com/count',
  };
  const optOutKey = 'portfolio.analytics.optOut';
  const titles = {
    page_view: 'Portfolio home',
    project_details_open: 'Project details opened',
    resume_open: 'Résumé link opened',
    outbound_click: 'Outbound link opened',
    contact_intent: 'Email link activated',
  };

  function hasExactKeys(value, keys) {
    return value !== null && typeof value === 'object' && !Array.isArray(value)
      && Reflect.ownKeys(value).length === keys.length
      && keys.every((key) => Object.hasOwn(value, key));
  }

  function validConfig(settings) {
    if (!hasExactKeys(settings, [
      'enabled', 'provider', 'schemaVersion', 'portfolioVersion', 'environment', 'measurementId',
    ])
      || settings.schemaVersion !== 1 || settings.portfolioVersion !== 'v1'
      || settings.measurementId !== null) return false;

    if (settings.enabled === false && settings.provider === 'none') {
      return settings.environment === 'production';
    }

    const local = ['http:', 'https:'].includes(location.protocol)
      && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
    if (settings.enabled !== true) return false;
    if (settings.provider === 'recording') {
      return local && ['development', 'test'].includes(settings.environment);
    }
    if (settings.provider !== 'goatcounter' || window.top !== window) return false;
    if (settings.environment === 'test') return local;
    return settings.environment === 'production'
      && location.origin === 'https://jmgabriel13.github.io'
      && location.pathname === '/portfolio.dev/';
  }

  function validOutbound(properties) {
    if (hasExactKeys(properties, ['destination', 'placement', 'project_id'])) {
      if (!projectPlacements.has(properties.placement)) return false;
      return (properties.destination === 'demo' && properties.project_id === 'custom_pos')
        || (properties.destination === 'github' && sourceProjects.has(properties.project_id));
    }
    if (!hasExactKeys(properties, ['destination', 'placement'])) return false;
    return (properties.destination === 'github' && ['work_footer', 'footer'].includes(properties.placement))
      || (properties.destination === 'linkedin' && properties.placement === 'footer');
  }

  function validEvent(name, properties) {
    switch (name) {
      case 'page_view':
        return hasExactKeys(properties, []);
      case 'project_details_open':
        return hasExactKeys(properties, ['project_id']) && projectIds.has(properties.project_id);
      case 'resume_open':
        return hasExactKeys(properties, ['placement']) && resumePlacements.has(properties.placement);
      case 'outbound_click':
        return validOutbound(properties);
      case 'contact_intent':
        return hasExactKeys(properties, ['placement']) && contactPlacements.has(properties.placement);
      default:
        return false;
    }
  }

  const disabledAdapter = { start: () => false, send() {}, stop() {} };

  function createRecordingAdapter() {
    const events = [];
    return {
      start: () => true,
      send: (event) => events.push({ ...event, properties: { ...event.properties } }),
      stop() {},
      events,
    };
  }


  function goatCounterFields({ name, portfolio_version: version, properties }) {
    if (version !== 'v1' || !validEvent(name, properties)) return null;
    if (name === 'page_view') return { p: '/' + version + '/home', t: titles[name] };

    const segments = [version, name];
    if (name === 'outbound_click') segments.push(properties.destination);
    if (properties.placement) segments.push(properties.placement);
    if (properties.project_id) segments.push(properties.project_id);
    return { p: segments.join('.'), t: titles[name], e: '1', ns: '1' };
  }

  function mayCollect() {
    try {
      return localStorage.getItem(optOutKey) === null;
    } catch {
      return false;
    }
  }

  function createGoatCounterAdapter(environment) {
    const endpoint = goatCounterEndpoints[environment];
    return {
      start: () => mayCollect(),
      send(event) {
        if (!mayCollect()) return;
        const fields = goatCounterFields(event);
        if (!fields) return;
        const url = new URL(endpoint);
        url.search = new URLSearchParams({ ...fields, s: String(screen.width) });
        // Async failures are isolated. Each dispatch is best effort and never retried.
        return fetch(url, {
          mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer',
          redirect: 'error', cache: 'no-store', keepalive: true,
        }).then((response) => {
          if (!response.ok) throw new Error('Analytics request failed');
        });
      },
      stop() {},
    };
  }

  function setupPrivacyControl(stopCollection) {
    const control = document.querySelector('#analytics-opt-out');
    const status = document.querySelector('#analytics-preference-status');
    if (!control || !status) return;

    function syncPreference() {
      try {
        control.checked = localStorage.getItem(optOutKey) !== null;
        status.textContent = control.checked ? 'Opt-out saved on this browser.' : '';
      } catch {
        control.checked = true;
        control.disabled = true;
        status.textContent = 'Browser storage is unavailable. Analytics is off in this browser.';
      }
      if (control.checked) stopCollection();
    }

    control.addEventListener('change', () => {
      if (control.checked) stopCollection();
      try {
        if (control.checked) localStorage.setItem(optOutKey, '1');
        else localStorage.removeItem(optOutKey);
        status.textContent = control.checked
          ? 'Opt-out saved on this browser.'
          : 'Preference saved. It applies on your next page load.';
      } catch {
        stopCollection();
        control.checked = true;
        control.disabled = true;
        status.textContent = 'Could not save your preference. Analytics is off on this page.';
      }
    });
    window.addEventListener('storage', (event) => {
      if (event.key === optOutKey || event.key === null) {
        syncPreference();
      }
    });
    window.addEventListener('pageshow', syncPreference);
    control.closest('[data-analytics-preference]').hidden = false;
    syncPreference();
  }

  function initialize(settings, adapter) {
    if (!validConfig(settings) || !settings.enabled || document[initialized]) return;
    Object.defineProperty(document, initialized, { value: true });
    adapter ??= settings.provider === 'goatcounter'
      ? createGoatCounterAdapter(settings.environment) : disabledAdapter;

    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    const openedProjects = new Set();
    const state = settings.provider === 'goatcounter'
      ? document.querySelector('[data-analytics-state]') : null;

    function stop() {
      if (listeners.signal.aborted) return;
      listeners.abort();
      if (state) state.textContent = 'Analytics is off for this page.';
      try {
        adapter.stop();
      } catch {
        // Adapter cleanup must not affect portfolio behavior.
      }
    }

    function track(name, properties) {
      if (listeners.signal.aborted || !validEvent(name, properties)) return false;
      try {
        const result = adapter.send({
          name,
          schema_version: settings.schemaVersion,
          portfolio_version: settings.portfolioVersion,
          environment: settings.environment,
          page_id: 'home',
          properties,
        });
        result?.catch?.(stop);
        return true;
      } catch {
        stop();
        return false;
      }
    }

    function onLinkActivation(event) {
      if (!event.isTrusted || event.defaultPrevented
        || event.button !== (event.type === 'auxclick' ? 1 : 0)) return;
      const link = event.target.closest?.('a[href][data-analytics-action]');
      if (!link) return;
      const { analyticsAction, placement, destination, projectId } = link.dataset;
      // Wait for all event listeners to finish so a later cancellation also wins.
      setTimeout(() => {
        if (event.defaultPrevented) return;
        if (analyticsAction === 'resume_open' || analyticsAction === 'contact_intent') {
          if (destination === undefined && projectId === undefined) track(analyticsAction, { placement });
        } else if (analyticsAction === 'outbound_click') {
          const properties = { destination, placement };
          if (projectId !== undefined) properties.project_id = projectId;
          track(analyticsAction, properties);
        }
      }, 0);
    }

    function startCollection() {
      try {
        if (!adapter.start() || !track('page_view', {})) {
          stop();
          return;
        }
        if (state) state.textContent = 'Analytics is on for this page.';
        window.addEventListener('click', onLinkActivation, options);
        window.addEventListener('auxclick', onLinkActivation, options);
        for (const disclosure of document.querySelectorAll('details[data-project-id]')) {
          const { projectId } = disclosure.dataset;
          if (!projectIds.has(projectId)) continue;
          let wasOpen = disclosure.open;
          disclosure.addEventListener('toggle', () => {
            const opened = disclosure.open && !wasOpen;
            wasOpen = disclosure.open;
            if (opened && !openedProjects.has(projectId)
              && track('project_details_open', { project_id: projectId })) {
              openedProjects.add(projectId);
            }
          }, options);
        }
        window.addEventListener('pagehide', (event) => {
          if (!event.persisted) stop();
        }, options);
      } catch {
        stop();
        return;
      }
    }

    // A speculative or background document should count only once a visitor sees it.
    const canStart = () => !document.prerendering && document.visibilityState === 'visible';
    if (settings.provider === 'goatcounter' && !canStart()) {
      const startWhenVisible = () => {
        if (!canStart()) return;
        document.removeEventListener('prerenderingchange', startWhenVisible);
        document.removeEventListener('visibilitychange', startWhenVisible);
        startCollection();
      };
      document.addEventListener('prerenderingchange', startWhenVisible, options);
      document.addEventListener('visibilitychange', startWhenVisible, options);
    } else {
      startCollection();
    }

    return { stop };
  }

  let collection;
  setupPrivacyControl(() => collection?.stop());
  collection = initialize(config);
})();
