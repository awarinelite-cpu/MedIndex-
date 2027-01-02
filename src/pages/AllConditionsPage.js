// src/pages/AllConditionsPage.js
// Route: /conditions
// One searchable A-Z list of every clinical condition in the app (seeded,
// minus any an admin hid, with admin renames applied, plus custom/AI-approved
// ones). Tapping a condition opens its system page with that condition's
// card already expanded, the same state SystemPage restores on Back.
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Search, X } from 'lucide-react';
import { WaveBackdrop, CrossArt } from '../components/dashboard/HeroArt';
import { SYSTEM_CONDITIONS } from '../data/systemConditions';
import { ANATOMICAL_SYSTEMS } from '../data/anatomicalSystems';
import { useCustomConditions } from '../hooks/useCustomConditions';
import { useConditionClinicalInfo } from '../hooks/useConditionClinicalInfo';
import { useAuth } from '../context/AuthContext';
import { logSearch } from '../utils/logSearch';
import ConditionThumb, { ORGAN_THUMBS } from '../components/ConditionThumb';
import { ENDEMIC_CATEGORIES, ENDEMIC_STATUS, ENDEMIC_PRIORITY, ENDEMIC_CONDITION_MAP } from '../data/endemicDiseases';

const VIEWS = [['all', 'All conditions'], ['system', 'Body system'], ['az', 'A-Z'], ['endemic', 'Local Endemic conditions']];

export default function AllConditionsPage() {
  const navigate = useNavigate();
  const { customConditionsBySystem, hiddenConditionIdsBySystem, labelOverridesBySystem } = useCustomConditions();
  const { imagesByCondition } = useConditionClinicalInfo();
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  // The selected tab lives in the URL (?view=endemic) so that Back from a
  // condition profile returns to the same tab instead of resetting to All.
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = searchParams.get('view');
  const view = VIEWS.some(([k]) => k === requested) ? requested : 'all';
  const setView = (v) => setSearchParams(v === 'all' ? {} : { view: v }, { replace: true });

  const all = useMemo(() => {
    const systemNames = new Map(ANATOMICAL_SYSTEMS.map(s => [s.id, s.name]));
    const systemIds = new Set([
      ...Object.keys(SYSTEM_CONDITIONS),
      ...Object.keys(customConditionsBySystem || {}),
    ]);
    const rows = [];
    systemIds.forEach(systemId => {
      const hidden = new Set(hiddenConditionIdsBySystem?.[systemId] || []);
      const renames = labelOverridesBySystem?.[systemId] || {};
      const seen = new Set();
      [...(SYSTEM_CONDITIONS[systemId] || []), ...(customConditionsBySystem?.[systemId] || [])].forEach(c => {
        if (!c?.id || hidden.has(c.id) || seen.has(c.id)) return;
        seen.add(c.id);
        rows.push({
          id: c.id,
          systemId,
          systemName: (systemNames.get(systemId) || systemId).split(' & ')[0],
          label: renames[c.id] || c.label,
        });
      });
    });
    return rows.sort((a, b) => a.label.localeCompare(b.label));
  }, [customConditionsBySystem, hiddenConditionIdsBySystem, labelOverridesBySystem]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? all.filter(c => c.label.toLowerCase().includes(q) || c.systemName.toLowerCase().includes(q)) : all;
  }, [all, query]);

  // Log condition searches (admin 'Missing searches' page uses the zero-result ones).
  useEffect(() => {
    if (query.trim()) logSearch({ user, query, type: 'condition', resultCount: filtered.length });
  }, [user, query, filtered.length]);

  // Group under A-Z letter headings (anything non-alphabetic goes under #),
  // or under body-system headings in the Body system view.
  const groups = useMemo(() => {
    const map = new Map();
    filtered.forEach(c => {
      let key;
      if (view === 'system') key = c.systemName;
      else {
        const first = c.label.trim().charAt(0).toUpperCase();
        key = /[A-Z]/.test(first) ? first : '#';
      }
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(c);
    });
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [filtered, view]);

  // Endemic tab: Nigerian endemic diseases by category. Every disease maps to a
  // real condition profile (see ENDEMIC_CONDITION_MAP), so each row opens it.
  const endemicGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const byKey = new Map(all.map(c => [`${c.systemId}:${c.id}`, c]));
    return ENDEMIC_CATEGORIES.map(cat => ({
      cat,
      rows: cat.items
        .filter(name => !q || name.toLowerCase().includes(q) || cat.title.toLowerCase().includes(q))
        .map(name => {
          const [systemId, id] = ENDEMIC_CONDITION_MAP[name] || [];
          return {
            name,
            // Falls back to the raw ids if an admin has hidden the condition.
            condition: byKey.get(`${systemId}:${id}`) || (systemId && id ? { systemId, id } : null),
            status: ENDEMIC_STATUS[name],
            priority: ENDEMIC_PRIORITY.includes(name),
          };
        }),
    })).filter(g => g.rows.length > 0);
  }, [all, query]);

  const jumpTo = (letter) => {
    const el = document.getElementById(`cond-group-${letter}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openCondition = (c) => {
    navigate(`/condition/${c.systemId}/${c.id}`);
  };

  return (
    <div className="mi-cond">
      <div className="mi-cond-hero">
        <WaveBackdrop className="mi-cond-waves" />
        <CrossArt className="mi-cond-cross" />
        <button
          type="button"
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
          className="mi-cond-back"
        >
          <ArrowLeft size={22} strokeWidth={2.4} /> Back
        </button>
        <h1>Conditions</h1>
        <p className="mi-cond-sub">{all.length} conditions across every body system</p>
      </div>

      <div className="mi-cond-search">
        <Search size={22} strokeWidth={2.2} />
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search conditions..."
          aria-label="Search conditions"
        />
        {query && (
          <button type="button" className="mi-cond-clear" onClick={() => setQuery('')} aria-label="Clear search">
            <X size={16} />
          </button>
        )}
      </div>

      <div className="mi-cond-views" role="tablist" aria-label="Group conditions">
        {VIEWS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={view === key}
            className={`mi-cond-view ${view === key ? 'is-active' : ''}`}
            onClick={() => setView(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {view === 'az' && groups.length > 0 && (
        <div className="mi-cond-letters" aria-label="Jump to letter">
          {groups.map(([letter]) => (
            <button key={letter} type="button" onClick={() => jumpTo(letter)}>{letter}</button>
          ))}
        </div>
      )}

      {view === 'endemic' ? (
        endemicGroups.length === 0 ? (
          <p className="mi-cond-empty">No endemic diseases match "{query}".</p>
        ) : (
          <>
            <p className="mi-cond-sub" style={{ margin: '12px 4px 0', fontSize: 13 }}>
              Diseases endemic or regularly occurring in Nigeria. Not every disease is endemic nationwide; some occur as outbreaks or in particular regions.
            </p>
            {endemicGroups.map(({ cat, rows }) => (
              <section key={cat.id} id={`cond-group-${cat.id}`} className="mi-cond-group">
                <h2>{cat.title}</h2>
                <div className="mi-recent mi-cond-cards">
                  {rows.map(r => {
                    const c = r.condition;
                    const url = c ? imagesByCondition?.[c.id]?.[0]?.url : null;
                    const sub = [r.priority ? 'Priority' : null, r.status].filter(Boolean).join(' \u00b7 ') || 'Endemic disease';
                    return (
                      <button
                        type="button"
                        key={`${cat.id}:${r.name}`}
                        className="mi-recent-row mi-cond-card"
                        data-lp={c ? `condition:${c.systemId}:${c.id}` : undefined}
                        onClick={() => c && openCondition(c)}
                      >
                        <span className="mi-recent-thumb" style={{ background: '#e3eeff', color: '#1769e0' }}>
                          <ConditionThumb key={url || 'none'} url={url} art={c ? ORGAN_THUMBS[c.systemId] : undefined} />
                        </span>
                        <span className="mi-recent-main">
                          <span className="mi-recent-name">{r.name}</span>
                          <span className="mi-recent-sub">{sub}</span>
                        </span>
                        {c && <ChevronRight size={20} strokeWidth={2.4} className="mi-recent-chev" />}
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </>
        )
      ) : groups.length === 0 ? (
        <p className="mi-cond-empty">No conditions match "{query}".</p>
      ) : (
        groups.map(([heading, items]) => (
          <section key={heading} id={`cond-group-${heading}`} className="mi-cond-group">
            <h2>{heading}</h2>
            <div className="mi-recent mi-cond-cards">
              {items.map(c => {
                const url = imagesByCondition?.[c.id]?.[0]?.url;
                return (
                  <button type="button" key={`${c.systemId}:${c.id}`} className="mi-recent-row mi-cond-card" data-lp={`condition:${c.systemId}:${c.id}`} onClick={() => openCondition(c)}>
                    <span className="mi-recent-thumb" style={{ background: '#e3eeff', color: '#1769e0' }}>
                      <ConditionThumb key={url || 'none'} url={url} art={ORGAN_THUMBS[c.systemId]} />
                    </span>
                    <span className="mi-recent-main">
                      <span className="mi-recent-name">{c.label}</span>
                      <span className="mi-recent-sub">Condition &middot; {c.systemName}</span>
                    </span>
                    <ChevronRight size={20} strokeWidth={2.4} className="mi-recent-chev" />
                  </button>
                );
              })}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
