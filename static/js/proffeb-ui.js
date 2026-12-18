/**
 * ProfFeb UI Controller & Component Library
 * Default Light Mode, Lucide Icon Rendering, Command Palette,
 * Unified Toast System, and Settings Modal with Audio Cache Cleaner.
 */

(function () {
  'use strict';

  const ProfFebUI = {
    // 1. Theme Controller (LIGHT by default)
    theme: {
      get: function () {
        const stored = localStorage.getItem('proffeb_theme');
        if (stored) return stored;
        // Default to light theme per product design spec
        return 'light';
      },
      set: function (theme) {
        localStorage.setItem('proffeb_theme', theme);
        const root = document.documentElement;
        if (theme === 'dark') {
          root.classList.add('dark');
          root.setAttribute('data-theme', 'dark');
        } else {
          root.classList.remove('dark');
          root.setAttribute('data-theme', 'light');
        }
        
        // Update toggle buttons
        document.querySelectorAll('.pf-theme-toggle-label').forEach(el => {
          el.textContent = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
        });

        // Re-render Lucide icons if available
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
          setTimeout(() => window.lucide.createIcons(), 10);
        }

        window.dispatchEvent(new CustomEvent('proffeb-theme-changed', { detail: { theme } }));
      },
      toggle: function () {
        const current = this.get();
        const next = current === 'dark' ? 'light' : 'dark';
        this.set(next);
        ProfFebUI.toast({
          title: 'Theme Updated',
          message: `Switched to ${next === 'dark' ? 'Dark' : 'Light (Warm Editorial)'} mode.`,
          type: 'info',
          duration: 2500
        });
      },
      init: function () {
        this.set(this.get());
      }
    },

    // 2. Toast Notification Hub
    toast: function ({ title = '', message = '', type = 'info', duration = 3500 } = {}) {
      let container = document.getElementById('pf-toast-container');
      if (!container) {
        container = document.createElement('div');
        container.id = 'pf-toast-container';
        document.body.appendChild(container);
      }

      const colors = {
        success: 'var(--pf-success)',
        error: 'var(--pf-danger)',
        warning: 'var(--pf-warning)',
        info: 'var(--pf-primary)'
      };

      const toastEl = document.createElement('div');
      toastEl.className = 'pf-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.innerHTML = `
        <div style="color: ${colors[type] || colors.info}; font-size: 16px; margin-top: 1px;">
          ${type === 'success' ? '✓' : type === 'error' ? '✕' : type === 'warning' ? '⚠' : 'ℹ'}
        </div>
        <div style="flex: 1; min-width: 0;">
          ${title ? `<div style="font-weight: 700; font-size: 13px; color: var(--pf-text-primary); margin-bottom: 2px;">${title}</div>` : ''}
          <div style="font-size: 13px; color: var(--pf-text-secondary); line-height: 1.4;">${message}</div>
        </div>
        <button type="button" style="background: transparent; border: none; font-size: 14px; cursor: pointer; color: var(--pf-text-muted); padding: 0 4px;" onclick="this.parentElement.remove()">✕</button>
      `;

      container.appendChild(toastEl);
      requestAnimationFrame(() => toastEl.classList.add('pf-toast-visible'));

      if (duration > 0) {
        setTimeout(() => {
          toastEl.classList.remove('pf-toast-visible');
          setTimeout(() => toastEl.remove(), 250);
        }, duration);
      }
    },

    // 3. Settings & Cache Clear Modal
    settings: {
      open: function () {
        let modal = document.getElementById('pf-settings-modal');
        if (!modal) {
          modal = document.createElement('div');
          modal.id = 'pf-settings-modal';
          modal.className = 'pf-modal-overlay';
          modal.innerHTML = `
            <div class="pf-modal">
              <div style="padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--pf-border-subtle); display: flex; align-items: center; justify-content: space-between;">
                <div style="display: flex; align-items: center; gap: 0.625rem;">
                  <div style="width: 32px; height: 32px; border-radius: var(--pf-radius-sm); background: var(--pf-bg-surface-elevated); display: flex; align-items: center; justify-content: center; color: var(--pf-primary);">
                    <i data-lucide="settings" style="width: 18px; height: 18px;"></i>
                  </div>
                  <div>
                    <h3 style="font-size: 16px; font-weight: 700; margin: 0; color: var(--pf-text-primary);">Workstation Settings</h3>
                    <p style="font-size: 12px; margin: 0; color: var(--pf-text-muted);">Cache controls, neural voice preferences & storage</p>
                  </div>
                </div>
                <button type="button" class="pf-btn pf-btn-ghost pf-btn-sm" onclick="ProfFebUI.settings.close()">✕</button>
              </div>

              <div style="padding: 1.5rem; display: flex; flex-direction: column; gap: 1.25rem;">
                <!-- Zotero Reference Library Account Integration -->
                <div class="p-3.5 rounded-xl border" style="background: var(--pf-bg-surface-elevated); border-color: var(--pf-border-subtle);">
                  <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem;">
                    <div>
                      <div style="display: flex; align-items: center; gap: 8px;">
                        <span style="font-size: 14px; font-weight: 700; color: var(--pf-text-primary);">Zotero Library Integration</span>
                        <span id="pf-zotero-status-indicator"></span>
                      </div>
                      <div style="font-size: 12px; color: var(--pf-text-muted); margin-top: 2px;">
                        Connect your personal Zotero User ID and API Key to import papers and PDFs.
                      </div>
                    </div>
                    <button type="button" class="pf-btn pf-btn-secondary pf-btn-sm" onclick="ProfFebUI.settings.close(); ProfFebUI.zotero.open();">
                      Advanced
                    </button>
                  </div>
                  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px;">
                    <input id="pf-settings-zotero-id" type="text" placeholder="Zotero User ID" value="${localStorage.getItem('pf_zotero_user_id') || ''}" style="padding:6px 10px;border-radius:8px;border:1px solid var(--pf-border-default);background:var(--pf-bg-surface);color:var(--pf-text-primary);font-size:12px;" />
                    <input id="pf-settings-zotero-key" type="password" placeholder="Zotero API Key" value="${localStorage.getItem('pf_zotero_api_key') || ''}" style="padding:6px 10px;border-radius:8px;border:1px solid var(--pf-border-default);background:var(--pf-bg-surface);color:var(--pf-text-primary);font-size:12px;" />
                  </div>
                  <button type="button" class="pf-btn pf-btn-primary pf-btn-sm" style="margin-top:8px;" onclick="localStorage.setItem('pf_zotero_user_id', document.getElementById('pf-settings-zotero-id').value.trim()); localStorage.setItem('pf_zotero_api_key', document.getElementById('pf-settings-zotero-key').value.trim()); ProfFebUI.toast({title:'Saved', message:'Zotero credentials saved in Settings.', type:'success'});">Save Zotero</button>
                </div>

                <!-- Audio Cache Controls -->
                <div class="p-3.5 rounded-xl border" style="background: var(--pf-bg-surface-elevated); border-color: var(--pf-border-subtle);">
                  <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem;">
                    <div>
                      <div style="font-size: 14px; font-weight: 700; color: var(--pf-text-primary);">Audio & Manuscript Cache</div>
                      <div style="font-size: 12px; color: var(--pf-text-muted); margin-top: 2px;">
                        Zlib in-memory and local browser cache for synthesized audio briefings and KaTeX formulas.
                      </div>
                    </div>
                    <button type="button" class="pf-btn pf-btn-secondary pf-btn-sm" style="color: var(--pf-danger); border-color: rgba(225,29,72,0.3);" onclick="ProfFebUI.settings.clearCache()">
                      Clear Cache
                    </button>
                  </div>
                </div>

                <!-- Appearance Preference -->
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <div>
                    <div style="font-size: 14px; font-weight: 600; color: var(--pf-text-primary);">Theme Mode</div>
                    <div style="font-size: 12px; color: var(--pf-text-muted);">Toggle between warm light editorial paper and dark midnight</div>
                  </div>
                  <button type="button" class="pf-btn pf-btn-secondary pf-btn-sm" onclick="ProfFebUI.theme.toggle()">
                    <span class="pf-theme-toggle-label">${ProfFebUI.theme.get() === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
                  </button>
                </div>

                <!-- Engine Status Summary -->
                <div style="font-size: 12px; color: var(--pf-text-muted); padding-top: 0.5rem; border-top: 1px solid var(--pf-border-subtle); display: flex; justify-content: space-between;">
                  <span>ScholarOS Research OS v2.0.0</span>
                  <span>7 Neural Engines Operational</span>
                </div>
              </div>
            </div>
          `;
          document.body.appendChild(modal);
          modal.addEventListener('click', (e) => {
            if (e.target === modal) ProfFebUI.settings.close();
          });
        }

        ProfFebUI.zotero.updateStatusBadge();
        modal.classList.add('active');
        if (window.lucide) window.lucide.createIcons();
      },
      close: function () {
        const modal = document.getElementById('pf-settings-modal');
        if (modal) modal.classList.remove('active');
      },
      clearCache: function () {
        if (confirm("Reset and clear audio synthesis cache? Your saved papers and database entries remain safe.")) {
          try {
            localStorage.removeItem('proffeb_audio_cache');
            localStorage.removeItem('proffeb_recent_papers');
          } catch (e) {}

          ProfFebUI.toast({
            title: "Audio Cache Cleared",
            message: "Temporary audio buffers reset. Ready for clean neural synthesis.",
            type: "success"
          });
          ProfFebUI.settings.close();
        }
      }
    },

    // 4. Zotero Account Integration Controller
    zotero: {
      getCredentials: function () {
        return {
          id: localStorage.getItem('zam_zotero_id') || '',
          key: localStorage.getItem('zam_zotero_key') || '',
          type: localStorage.getItem('zam_zotero_type') || 'user'
        };
      },
      saveCredentials: async function (id, key, type = 'user') {
        localStorage.setItem('zam_zotero_id', id);
        if (key) localStorage.setItem('zam_zotero_key', key);
        localStorage.setItem('zam_zotero_type', type);

        // If authenticated with Supabase, persist to backend profile
        if (window.ProfFebAuth && window.ProfFebAuth.token) {
          try {
            await fetch('/api/user/zotero', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                library_id: id,
                api_key: key || undefined,
                library_type: type
              })
            });
          } catch (e) {
            console.warn('Could not sync Zotero credentials to cloud profile:', e);
          }
        }
        this.updateStatusBadge();
        window.dispatchEvent(new CustomEvent('proffeb-zotero-updated', { detail: { id, type } }));
      },
      clearCredentials: function () {
        localStorage.removeItem('zam_zotero_id');
        localStorage.removeItem('zam_zotero_key');
        localStorage.removeItem('zam_zotero_type');
        ProfFebUI.toast({
          title: 'Zotero Disconnected',
          message: 'Saved Zotero library credentials have been cleared.',
          type: 'info'
        });
        this.updateStatusBadge();
        this.close();
        window.dispatchEvent(new CustomEvent('proffeb-zotero-updated', { detail: { id: '', type: 'user' } }));
      },
      updateStatusBadge: function () {
        const creds = this.getCredentials();
        const badge = document.getElementById('pf-zotero-status-indicator');
        if (badge) {
          if (creds.id) {
            badge.innerHTML = `<span class="pf-badge pf-badge-emerald" style="font-size:10px;">Connected (ID: ${creds.id})</span>`;
          } else {
            badge.innerHTML = `<span class="pf-badge pf-badge-amber" style="font-size:10px;">Not Configured</span>`;
          }
        }
      },
      toggleKeyVisibility: function () {
        const input = document.getElementById('pf-zotero-modal-key');
        const btn = document.getElementById('pf-zotero-toggle-key-btn');
        if (!input || !btn) return;
        if (input.type === 'password') {
          input.type = 'text';
          btn.textContent = 'Hide';
        } else {
          input.type = 'password';
          btn.textContent = 'Show';
        }
      },
      testConnection: async function () {
        const idInput = document.getElementById('pf-zotero-modal-id');
        const keyInput = document.getElementById('pf-zotero-modal-key');
        const typeInput = document.getElementById('pf-zotero-modal-type');
        const statusBox = document.getElementById('pf-zotero-modal-alert');
        const btn = document.getElementById('pf-zotero-test-btn');

        const id = (idInput ? idInput.value : '').trim();
        const key = (keyInput ? keyInput.value : '').trim();
        const type = (typeInput ? typeInput.value : 'user').trim();

        if (!id || !key) {
          if (statusBox) {
            statusBox.style.display = 'block';
            statusBox.style.background = 'var(--pf-danger-subtle)';
            statusBox.style.color = 'var(--pf-danger)';
            statusBox.style.border = '1px solid rgba(225,29,72,0.3)';
            statusBox.innerHTML = '<strong>Missing details:</strong> Please enter both your Zotero User ID and Private API Key.';
          }
          return;
        }

        if (btn) {
          btn.disabled = true;
          btn.textContent = 'Testing...';
        }

        try {
          const res = await fetch('/api/settings/test-zotero', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ library_id: id, api_key: key, library_type: type })
          });
          const data = await res.json();
          if (statusBox) {
            statusBox.style.display = 'block';
            if (data.success) {
              statusBox.style.background = 'var(--pf-success-subtle)';
              statusBox.style.color = 'var(--pf-success)';
              statusBox.style.border = '1px solid rgba(16,185,129,0.3)';
              statusBox.innerHTML = `<strong>Connected!</strong> ${data.message || 'Zotero credentials verified with library read access.'}`;
            } else {
              statusBox.style.background = 'var(--pf-danger-subtle)';
              statusBox.style.color = 'var(--pf-danger)';
              statusBox.style.border = '1px solid rgba(225,29,72,0.3)';
              statusBox.innerHTML = `<strong>Connection Failed:</strong> ${data.message || 'Invalid User ID or API Key. Check permissions.'}`;
            }
          }
        } catch (err) {
          if (statusBox) {
            statusBox.style.display = 'block';
            statusBox.style.background = 'var(--pf-danger-subtle)';
            statusBox.style.color = 'var(--pf-danger)';
            statusBox.style.border = '1px solid rgba(225,29,72,0.3)';
            statusBox.innerHTML = `<strong>Network Error:</strong> ${err.message}`;
          }
        } finally {
          if (btn) {
            btn.disabled = false;
            btn.textContent = 'Test Connection';
          }
        }
      },
      saveAndSync: async function () {
        const idInput = document.getElementById('pf-zotero-modal-id');
        const keyInput = document.getElementById('pf-zotero-modal-key');
        const typeInput = document.getElementById('pf-zotero-modal-type');
        const statusBox = document.getElementById('pf-zotero-modal-alert');
        const saveBtn = document.getElementById('pf-zotero-save-btn');

        const id = (idInput ? idInput.value : '').trim();
        const key = (keyInput ? keyInput.value : '').trim();
        const type = (typeInput ? typeInput.value : 'user').trim();

        if (!id) {
          if (statusBox) {
            statusBox.style.display = 'block';
            statusBox.style.background = 'var(--pf-danger-subtle)';
            statusBox.style.color = 'var(--pf-danger)';
            statusBox.innerHTML = 'Please enter your numeric Zotero User ID.';
          }
          return;
        }

        if (saveBtn) {
          saveBtn.disabled = true;
          saveBtn.textContent = 'Saving...';
        }

        await this.saveCredentials(id, key, type);

        ProfFebUI.toast({
          title: 'Zotero Connected',
          message: `Saved Library ID: ${id}. Initializing sync...`,
          type: 'success'
        });

        this.close();

        // If on /app and triggerZoteroSync exists, trigger it!
        if (typeof window.triggerZoteroSync === 'function') {
          window.triggerZoteroSync();
        }
      },
      open: function () {
        let modal = document.getElementById('pf-zotero-modal');
        const creds = this.getCredentials();

        if (!modal) {
          modal = document.createElement('div');
          modal.id = 'pf-zotero-modal';
          modal.className = 'pf-modal-overlay';
          modal.innerHTML = `
            <div class="pf-modal" style="max-width: 540px;">
              <div style="padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--pf-border-subtle); display: flex; align-items: center; justify-content: space-between;">
                <div style="display: flex; align-items: center; gap: 0.75rem;">
                  <div style="width: 36px; height: 36px; border-radius: 10px; background: var(--pf-engine-studio-bg); display: flex; align-items: center; justify-content: center; color: var(--pf-engine-studio); border: 1px solid var(--pf-engine-studio-border);">
                    <i data-lucide="library" style="width: 20px; height: 20px;"></i>
                  </div>
                  <div>
                    <h3 style="font-size: 16px; font-weight: 700; margin: 0; color: var(--pf-text-primary);">Connect Zotero Reference Library</h3>
                    <p style="font-size: 12px; margin: 0; color: var(--pf-text-muted);">Sync manuscripts, metadata & PDFs to your account</p>
                  </div>
                </div>
                <button type="button" class="pf-btn pf-btn-ghost pf-btn-sm" onclick="ProfFebUI.zotero.close()">✕</button>
              </div>

              <div style="padding: 1.5rem; display: flex; flex-direction: column; gap: 1.125rem;">
                
                <!-- Quick Instructions Banner -->
                <div style="padding: 0.875rem 1rem; border-radius: 12px; background: var(--pf-bg-surface-elevated); border: 1px solid var(--pf-border-subtle); font-size: 12px; line-height: 1.5; color: var(--pf-text-secondary);">
                  <div style="font-weight: 700; color: var(--pf-text-primary); margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
                    <i data-lucide="info" style="width: 14px; height: 14px; color: var(--pf-primary);"></i>
                    How to find your Zotero credentials:
                  </div>
                  <ol style="margin: 0; padding-left: 1.25rem;">
                    <li>Open <a href="https://www.zotero.org/settings/keys" target="_blank" style="color: var(--pf-primary); font-weight: 600; text-decoration: underline;">zotero.org/settings/keys</a> in a new tab.</li>
                    <li>Copy your numeric <strong>User ID</strong> (shown under "Your User ID for API calls").</li>
                    <li>Click <strong>Create new private key</strong> & ensure <strong>Allow library access</strong> and <strong>Allow file read</strong> are checked.</li>
                  </ol>
                </div>

                <!-- Live alert box -->
                <div id="pf-zotero-modal-alert" style="display: none; padding: 0.75rem 1rem; border-radius: 10px; font-size: 12px;"></div>

                <!-- User ID Field -->
                <div>
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                    <label style="font-size: 12px; font-weight: 700; color: var(--pf-text-primary);">Zotero User ID (Library ID)</label>
                    <a href="https://www.zotero.org/settings/keys" target="_blank" style="font-size: 11px; color: var(--pf-primary); text-decoration: none;">Find ID &rarr;</a>
                  </div>
                  <input id="pf-zotero-modal-id" type="text" placeholder="e.g. 1234567" value="${creds.id}" style="width: 100%; font-family: var(--pf-font-mono); font-size: 13px; padding: 8px 12px; border-radius: 10px; border: 1px solid var(--pf-border-default); background: var(--pf-bg-surface); color: var(--pf-text-primary); outline: none;">
                </div>

                <!-- API Key Field -->
                <div>
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                    <label style="font-size: 12px; font-weight: 700; color: var(--pf-text-primary);">Private API Key</label>
                    <a href="https://www.zotero.org/settings/keys/new" target="_blank" style="font-size: 11px; color: var(--pf-primary); text-decoration: none;">Generate Key &rarr;</a>
                  </div>
                  <div style="display: flex; gap: 8px;">
                    <input id="pf-zotero-modal-key" type="password" placeholder="e.g. 3jK8nAbCdEfGhIjK..." value="${creds.key}" style="flex: 1; font-family: var(--pf-font-mono); font-size: 13px; padding: 8px 12px; border-radius: 10px; border: 1px solid var(--pf-border-default); background: var(--pf-bg-surface); color: var(--pf-text-primary); outline: none;">
                    <button id="pf-zotero-toggle-key-btn" type="button" class="pf-btn pf-btn-secondary pf-btn-sm" onclick="ProfFebUI.zotero.toggleKeyVisibility()">Show</button>
                  </div>
                </div>

                <!-- Library Type Field -->
                <div>
                  <label style="font-size: 12px; font-weight: 700; color: var(--pf-text-primary); display: block; margin-bottom: 4px;">Library Type</label>
                  <select id="pf-zotero-modal-type" style="width: 100%; font-size: 13px; padding: 8px 12px; border-radius: 10px; border: 1px solid var(--pf-border-default); background: var(--pf-bg-surface); color: var(--pf-text-primary); outline: none;">
                    <option value="user" ${creds.type === 'user' ? 'selected' : ''}>Personal Library (user)</option>
                    <option value="group" ${creds.type === 'group' ? 'selected' : ''}>Group / Lab Library (group)</option>
                  </select>
                </div>

                <!-- Action Buttons -->
                <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 6px; padding-top: 1rem; border-top: 1px solid var(--pf-border-subtle);">
                  <div style="display: flex; gap: 8px;">
                    <button id="pf-zotero-test-btn" type="button" class="pf-btn pf-btn-secondary pf-btn-sm" onclick="ProfFebUI.zotero.testConnection()">
                      Test Connection
                    </button>
                    ${creds.id ? `<button type="button" class="pf-btn pf-btn-ghost pf-btn-sm" style="color: var(--pf-danger);" onclick="ProfFebUI.zotero.clearCredentials()">Disconnect</button>` : ''}
                  </div>
                  <button id="pf-zotero-save-btn" type="button" class="pf-btn pf-btn-primary pf-btn-sm" onclick="ProfFebUI.zotero.saveAndSync()" style="font-weight: 700;">
                    Save & Sync Now
                  </button>
                </div>

              </div>
            </div>
          `;
          document.body.appendChild(modal);
          modal.addEventListener('click', (e) => {
            if (e.target === modal) ProfFebUI.zotero.close();
          });
        } else {
          // Pre-populate latest values
          const idInput = document.getElementById('pf-zotero-modal-id');
          const keyInput = document.getElementById('pf-zotero-modal-key');
          const typeInput = document.getElementById('pf-zotero-modal-type');
          if (idInput) idInput.value = creds.id;
          if (keyInput) keyInput.value = creds.key;
          if (typeInput) typeInput.value = creds.type;
        }

        modal.classList.add('active');
        if (window.lucide) window.lucide.createIcons();
      },
      close: function () {
        const modal = document.getElementById('pf-zotero-modal');
        if (modal) modal.classList.remove('active');
      }
    },

    // 4. Collapsible Sidebar Controller (Desktop & Mobile Drawer)
    sidebar: {
      toggle: function () {
        const sidebar = document.querySelector('.pf-sidebar');
        if (!sidebar) return;

        // Mobile drawer behavior (<= 1024px)
        if (window.innerWidth <= 1024) {
          const isOpen = sidebar.classList.toggle('mobile-open');
          let backdrop = document.getElementById('pf-sidebar-backdrop');
          if (!backdrop) {
            backdrop = document.createElement('div');
            backdrop.id = 'pf-sidebar-backdrop';
            backdrop.className = 'pf-sidebar-backdrop';
            backdrop.onclick = () => ProfFebUI.sidebar.closeMobile();
            document.body.appendChild(backdrop);
          }
          if (isOpen) {
            backdrop.classList.add('active');
            document.body.style.overflow = 'hidden';
          } else {
            backdrop.classList.remove('active');
            document.body.style.overflow = '';
          }
          return;
        }

        // Desktop collapse behavior (> 1024px)
        const isCollapsed = sidebar.classList.toggle('collapsed');
        localStorage.setItem('proffeb_sidebar_collapsed', isCollapsed ? 'true' : 'false');
      },
      closeMobile: function () {
        const sidebar = document.querySelector('.pf-sidebar');
        if (sidebar) sidebar.classList.remove('mobile-open');
        const backdrop = document.getElementById('pf-sidebar-backdrop');
        if (backdrop) backdrop.classList.remove('active');
        document.body.style.overflow = '';
      },
      toggleMobile: function () {
        this.toggle();
      },
      init: function () {
        const sidebar = document.querySelector('.pf-sidebar');
        if (!sidebar) return;
        if (window.innerWidth > 1024) {
          const saved = localStorage.getItem('proffeb_sidebar_collapsed');
          if (saved === 'true') {
            sidebar.classList.add('collapsed');
          }
        }
        // Auto-close mobile drawer when user taps any nav link
        sidebar.querySelectorAll('.pf-nav-item').forEach(item => {
          item.addEventListener('click', () => {
            if (window.innerWidth <= 1024) {
              ProfFebUI.sidebar.closeMobile();
            }
          });
        });
      }
    },

    // 5. Global Command Palette (Cmd/Ctrl + K)
    palette: {
      open: function () {
        let palette = document.getElementById('pf-command-palette');
        if (!palette) {
          palette = document.createElement('div');
          palette.id = 'pf-command-palette';
          palette.className = 'pf-modal-overlay';
          palette.innerHTML = `
            <div class="pf-modal" style="max-width: 520px;">
              <div style="padding: 0.875rem 1rem; border-bottom: 1px solid var(--pf-border-subtle); display: flex; align-items: center; gap: 0.75rem;">
                <i data-lucide="search" style="color: var(--pf-text-muted); width: 18px; height: 18px;"></i>
                <input id="pf-palette-search" type="text" placeholder="Jump to an engine or action... (Esc to close)" style="border: none; background: transparent; width: 100%; font-size: 14px; color: var(--pf-text-primary); outline: none;">
                <kbd style="font-size: 10px; font-family: var(--pf-font-mono); padding: 2px 6px; border-radius: 4px; background: var(--pf-bg-surface-elevated); color: var(--pf-text-muted);">ESC</kbd>
              </div>
              <div id="pf-palette-results" style="max-height: 340px; overflow-y: auto; padding: 0.5rem;">
                <div style="font-size: 11px; font-weight: 700; color: var(--pf-text-muted); text-transform: uppercase; padding: 0.375rem 0.625rem;">Research Engines</div>
                <a href="/app" class="pf-nav-item" style="margin-bottom: 2px;">
                  <span class="pf-nav-icon-wrap" style="background: var(--pf-engine-studio-bg); color: var(--pf-engine-studio);"><i data-lucide="headphones" style="width: 15px; height: 15px;"></i></span>
                  <div style="flex: 1;"><div style="font-weight: 600;">01. Research Studio</div><div style="font-size: 11px; color: var(--pf-text-muted);">Spoken audio & math deconstruction</div></div>
                </a>
                <a href="/conferences" class="pf-nav-item" style="margin-bottom: 2px;">
                  <span class="pf-nav-icon-wrap" style="background: var(--pf-engine-scout-bg); color: var(--pf-engine-scout);"><i data-lucide="calendar" style="width: 15px; height: 15px;"></i></span>
                  <div style="flex: 1;"><div style="font-weight: 600;">02. Conference Scout</div><div style="font-size: 11px; color: var(--pf-text-muted);">CORE A* rankings & travel grant deadlines</div></div>
                </a>
                <a href="/radar" class="pf-nav-item" style="margin-bottom: 2px;">
                  <span class="pf-nav-icon-wrap" style="background: var(--pf-engine-radar-bg); color: var(--pf-engine-radar);"><i data-lucide="radar" style="width: 15px; height: 15px;"></i></span>
                  <div style="flex: 1;"><div style="font-weight: 600;">03. Novelty Radar</div><div style="font-size: 11px; color: var(--pf-text-muted);">Literature gap analysis & competitor matrix</div></div>
                </a>
                <a href="/reviewer" class="pf-nav-item" style="margin-bottom: 2px;">
                  <span class="pf-nav-icon-wrap" style="background: var(--pf-engine-reviewer-bg); color: var(--pf-engine-reviewer);"><i data-lucide="shield-alert" style="width: 15px; height: 15px;"></i></span>
                  <div style="flex: 1;"><div style="font-weight: 600;">04. AI Reviewer #2</div><div style="font-size: 11px; color: var(--pf-text-muted);">Adversarial manuscript audit & rebuttal coach</div></div>
                </a>
                <a href="/grants" class="pf-nav-item" style="margin-bottom: 2px;">
                  <span class="pf-nav-icon-wrap" style="background: var(--pf-engine-grants-bg); color: var(--pf-engine-grants);"><i data-lucide="badge-dollar-sign" style="width: 15px; height: 15px;"></i></span>
                  <div style="flex: 1;"><div style="font-weight: 600;">05. Funding Radar</div><div style="font-size: 11px; color: var(--pf-text-muted);">Doctoral fellowships & travel stipends</div></div>
                </a>
                <a href="/lab-connector" class="pf-nav-item" style="margin-bottom: 2px;">
                  <span class="pf-nav-icon-wrap" style="background: var(--pf-engine-lab-bg); color: var(--pf-engine-lab);"><i data-lucide="building-2" style="width: 15px; height: 15px;"></i></span>
                  <div style="flex: 1;"><div style="font-weight: 600;">06. Lab Connector</div><div style="font-size: 11px; color: var(--pf-text-muted);">Postdoc & visiting researcher matching</div></div>
                </a>
                <a href="/agent" class="pf-nav-item" style="margin-bottom: 2px;">
                  <span class="pf-nav-icon-wrap" style="background: var(--pf-engine-copilot-bg); color: var(--pf-engine-copilot);"><i data-lucide="bot" style="width: 15px; height: 15px;"></i></span>
                  <div style="flex: 1;"><div style="font-weight: 600;">07. Academic Co-Pilot</div><div style="font-size: 11px; color: var(--pf-text-muted);">Autonomous application dispatch & GitHub twin</div></div>
                </a>
                <div style="font-size: 11px; font-weight: 700; color: var(--pf-text-muted); text-transform: uppercase; padding: 0.625rem 0.625rem 0.375rem; border-top: 1px solid var(--pf-border-subtle); margin-top: 4px;">Integrations & Preferences</div>
                <button type="button" onclick="ProfFebUI.palette.close(); ProfFebUI.zotero.open();" class="pf-nav-item" style="width: 100%; border: none; background: transparent; cursor: pointer; text-align: left; margin-bottom: 2px;">
                  <span class="pf-nav-icon-wrap" style="background: var(--pf-engine-studio-bg); color: var(--pf-engine-studio);"><i data-lucide="library" style="width: 15px; height: 15px;"></i></span>
                  <div style="flex: 1;"><div style="font-weight: 600;">Connect Zotero Reference Library</div><div style="font-size: 11px; color: var(--pf-text-muted);">Setup personal or lab Zotero credentials & API sync</div></div>
                </button>
                <button type="button" onclick="ProfFebUI.palette.close(); ProfFebUI.settings.open();" class="pf-nav-item" style="width: 100%; border: none; background: transparent; cursor: pointer; text-align: left;">
                  <span class="pf-nav-icon-wrap" style="background: var(--pf-bg-surface-elevated); color: var(--pf-text-secondary);"><i data-lucide="settings" style="width: 15px; height: 15px;"></i></span>
                  <div style="flex: 1;"><div style="font-weight: 600;">Workstation Settings</div><div style="font-size: 11px; color: var(--pf-text-muted);">Audio cache controls & appearance mode</div></div>
                </button>
              </div>
            </div>
          `;
          document.body.appendChild(palette);
          palette.addEventListener('click', (e) => {
            if (e.target === palette) ProfFebUI.palette.close();
          });
        }

        palette.classList.add('active');
        const input = document.getElementById('pf-palette-search');
        if (input) {
          input.value = '';
          input.focus();
        }
        if (window.lucide) window.lucide.createIcons();
      },
      close: function () {
        const palette = document.getElementById('pf-command-palette');
        if (palette) palette.classList.remove('active');
      }
    },

    // 6. Global Init
    init: function () {
      this.theme.init();
      this.sidebar.init();

      // Keyboard listener for Cmd+K and Esc
      document.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
          e.preventDefault();
          ProfFebUI.palette.open();
        } else if (e.key === 'Escape') {
          ProfFebUI.palette.close();
          ProfFebUI.settings.close();
        }
      });

      // Auto-render Lucide icons on load
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    }
  };

  window.ProfFebUI = ProfFebUI;
  document.addEventListener('DOMContentLoaded', () => ProfFebUI.init());
})();

// Register PWA Service Worker for desktop/mobile installability + update notifications
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then((reg) => {
      reg.addEventListener('updatefound', () => {
        const newWorker = reg.installing;
        if (!newWorker) return;
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            if (window.ProfFebUI && ProfFebUI.toast) {
              ProfFebUI.toast({
                title: 'Update Available',
                message: 'A new version of ScholarOS is ready. Reloading to apply...',
                type: 'info',
                duration: 4000
              });
            }
            setTimeout(() => window.location.reload(), 2000);
          }
        });
      });
    }).catch(() => {});
  });
}

// Desktop Standalone App detection & 1-click Install Prompt
(function () {
  if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
    document.documentElement.classList.add('pf-desktop-app');
  }
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    window.__pfDeferredInstallPrompt = e;
    const footer = document.querySelector('.pf-sidebar-footer');
    if (footer && !document.getElementById('pf-install-app-btn')) {
      const btn = document.createElement('button');
      btn.id = 'pf-install-app-btn';
      btn.type = 'button';
      btn.className = 'pf-btn pf-btn-primary pf-btn-sm';
      btn.style.cssText = 'justify-content:flex-start;width:100%;margin-bottom:4px;';
      btn.innerHTML = '<i data-lucide="download"></i><span class="pf-sidebar-text">Install Desktop App</span>';
      btn.onclick = async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        deferredPrompt = null;
        btn.remove();
      };
      footer.prepend(btn);
      if (window.lucide) lucide.createIcons();
    }
  });
})();

// BYOK (Bring Your Own Gemini API Key) helper
window.ProfFebUI = window.ProfFebUI || {};
window.ProfFebUI.byok = {
  get: () => localStorage.getItem('pf_custom_gemini_key') || '',
  set: (key) => {
    const clean = (key || '').trim();
    if (clean) localStorage.setItem('pf_custom_gemini_key', clean);
    else localStorage.removeItem('pf_custom_gemini_key');
  }
};

// Academic Theme Presets (Oxford Light, Parchment Sepia, Scholar Dark, Forest Study)
(function () {
  const applyPreset = (preset) => {
    const html = document.documentElement;
    if (preset === 'dark') {
      html.setAttribute('data-theme', 'dark');
      html.removeAttribute('data-theme-preset');
    } else if (preset === 'forest') {
      html.setAttribute('data-theme', 'dark');
      html.setAttribute('data-theme-preset', 'forest');
    } else if (preset === 'sepia') {
      html.setAttribute('data-theme', 'light');
      html.setAttribute('data-theme-preset', 'sepia');
    } else {
      html.setAttribute('data-theme', 'light');
      html.removeAttribute('data-theme-preset');
    }
    localStorage.setItem('pf_theme_preset', preset);
  };

  const saved = localStorage.getItem('pf_theme_preset');
  if (saved) applyPreset(saved);

  window.addEventListener('DOMContentLoaded', () => {
    const footer = document.querySelector('.pf-sidebar-footer');
    if (footer && !document.getElementById('pf-theme-preset-select')) {
      const sel = document.createElement('select');
      sel.id = 'pf-theme-preset-select';
      sel.title = 'Choose Academic Theme';
      sel.className = 'pf-btn pf-btn-ghost pf-btn-sm';
      sel.style.cssText = 'width:100%;justify-content:flex-start;font-size:12px;border:1px solid var(--pf-border-subtle);margin-bottom:4px;';
      sel.innerHTML = `
        <option value="oxford">Oxford Paper (Light)</option>
        <option value="sepia">Parchment Sepia</option>
        <option value="dark">Scholar Dark</option>
        <option value="forest">Forest Study (Dark)</option>
      `;
      sel.value = saved || 'oxford';
      sel.onchange = (e) => applyPreset(e.target.value);
      footer.prepend(sel);
    }
  });
})();

// Detect Electron Desktop App in addition to standalone PWA
if (navigator.userAgent && navigator.userAgent.includes('Electron')) {
  document.documentElement.classList.add('pf-desktop-app');
}

// Hide or show Academic Co-Pilot (/agent) based on Admin Config
window.addEventListener('DOMContentLoaded', () => {
  fetch('/api/public/config')
    .then((r) => (r.ok ? r.json() : null))
    .then((cfg) => {
      if (cfg && cfg.copilot_enabled === false) {
        document.querySelectorAll('a[href="/agent"]').forEach((el) => {
          el.style.display = 'none';
        });
      }
    })
    .catch(() => {});
});

// Desktop App Update Check (Tauri / Electron / Standalone)
window.addEventListener('DOMContentLoaded', () => {
  const isDesktop = !!(window.__TAURI__ || window.__TAURI_INTERNALS__ || (navigator.userAgent && navigator.userAgent.includes('Electron')) || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches));
  if (!isDesktop) return;
  document.documentElement.classList.add('pf-desktop-app');
  const CURRENT_DESKTOP_VER = localStorage.getItem('pf_desktop_ver') || 'v1.0.4';
  fetch('https://api.github.com/repos/Febiri/scholaraudio-saas/releases/latest')
    .then((r) => (r.ok ? r.json() : null))
    .then((rel) => {
      if (rel && rel.tag_name && rel.tag_name !== CURRENT_DESKTOP_VER) {
        if (!document.getElementById('pf-desktop-update-bar')) {
          const bar = document.createElement('div');
          bar.id = 'pf-desktop-update-bar';
          bar.style.cssText = 'position:fixed;bottom:16px;right:16px;z-index:9999;background:var(--pf-bg-surface);border:1px solid var(--pf-primary);border-radius:12px;padding:12px 16px;box-shadow:0 10px 25px rgba(0,0,0,0.18);display:flex;align-items:center;gap:12px;max-width:360px;';
          bar.innerHTML = `
            <div style="flex:1;min-width:0;">
              <div style="font-size:13px;font-weight:700;color:var(--pf-text-primary);">Update Available (${rel.tag_name})</div>
              <div style="font-size:11px;color:var(--pf-text-secondary);margin-top:2px;">Click Update Now to apply and refresh.</div>
            </div>
            <button type="button" id="pf-apply-update-btn" class="pf-btn pf-btn-primary pf-btn-sm" style="white-space:nowrap;">Update Now</button>
            <button type="button" onclick="this.parentElement.remove()" style="background:none;border:none;color:var(--pf-text-muted);cursor:pointer;font-size:16px;line-height:1;">&times;</button>
          `;
          document.body.appendChild(bar);
          document.getElementById('pf-apply-update-btn').onclick = async () => {
            localStorage.setItem('pf_desktop_ver', rel.tag_name);
            if ('caches' in window) {
              const keys = await caches.keys();
              await Promise.all(keys.map((k) => caches.delete(k)));
            }
            window.location.reload();
          };
        }
      }
    })
    .catch(() => {});
});
