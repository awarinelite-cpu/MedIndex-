// src/pages/DrugClassNotePage.js  (/classes/:classId)
// Full extensive note for one drug class, then its subclasses; each subclass
// opens to its own note and the drugs under it (tap a drug -> drug profile,
// Back returns here with the same subclass still open).
import React, { useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight, ExternalLink, Search } from 'lucide-react';
import { useDrugs } from '../hooks/useDrugs';
import { useAuth } from '../context/AuthContext';
import { findClassById } from '../data/drugClassTaxonomy';
import { classifyDrugTaxonomyAll } from '../utils/classifyDrugTaxonomy';
import { DrugRow, classVisual } from '../components/TaxonomyBrowser';
import { subclassIcon } from '../utils/subclassIcons';
import { useClassNotes } from '../hooks/useClassNotes';
import ClassNoteView from '../components/ClassNoteView';
import ClassNoteGoogle from '../components/ClassNoteGoogle';
import { googleClassPlainUrl } from '../utils/googleClassNote';

function NoteBlock({ classId, noteKey, label, parentLabel, note, drugs, loading, isAdmin }) {
  const has = note && Object.keys(note).length > 0;
  return (
    <div>
      {has && <ClassNoteView note={note} drugs={drugs} />}
      {!has && !loading && (
        <p className="text-sm text-drug-muted italic mb-1">
          No extensive note has been added for {label} yet.{' '}
          {!isAdmin && (
            <a href={googleClassPlainUrl(label)} target="_blank" rel="noopener noreferrer"
              className="not-italic font-semibold text-primary-700 inline-flex items-center gap-1">
              Search Google <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </p>
      )}
      <ClassNoteGoogle classId={classId} noteKey={noteKey} label={label} parentLabel={parentLabel} existing={note} />
    </div>
  );
}

export default function DrugClassNotePage() {
  const { classId } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { drugs: ALL_DRUGS, loading } = useDrugs();
  const { isAdmin } = useAuth();
  const { notes, loading: notesLoading } = useClassNotes(classId);
  const classDef = findClassById(classId);
  const openSubId = params.get('sub') || '';

  const groups = useMemo(() => {
    if (!classDef) return [];
    const bySub = new Map();
    for (const drug of ALL_DRUGS) {
      for (const hit of classifyDrugTaxonomyAll(drug)) {
        if (hit.classId !== classDef.id) continue;
        if (!bySub.has(hit.subclassId)) bySub.set(hit.subclassId, []);
        bySub.get(hit.subclassId).push(drug);
      }
    }
    return [...classDef.subclasses]
      .sort((x, y) => (x.name || '').localeCompare(y.name || '', undefined, { sensitivity: 'base', numeric: true }))
      .map(subclass => ({
        subclass,
        drugs: (bySub.get(subclass.id) || []).sort((a, b) => (a.generic_name || '').localeCompare(b.generic_name || '')),
      }));
  }, [ALL_DRUGS, classDef]);

  const totalDrugs = useMemo(() => {
    const ids = new Set();
    groups.forEach(g => g.drugs.forEach(d => ids.add(d.id)));
    return ids.size;
  }, [groups]);

  const toggleSub = id => {
    const next = new URLSearchParams(params);
    if (openSubId === id) next.delete('sub'); else next.set('sub', id);
    setParams(next, { replace: true });
  };

  if (!classDef) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-drug-muted mb-4">That drug class was not found.</p>
        <button onClick={() => navigate('/classes')} className="px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold">
          Back to drug classes
        </button>
      </div>
    );
  }

  const { icon: ClassIcon } = classVisual(classDef.id);

  return (
    <div className="cp-page max-w-3xl lg:max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <button onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/classes'))} className="cp-back">
        <ArrowLeft className="w-6 h-6" /> Back
      </button>

      <div className="cp-hero">
        <ClassIcon className="cp-hero-icon" strokeWidth={1.4} />
        <span className="cp-hero-divider" />
        <div className="min-w-0">
          <h1 className="cp-hero-title">{classDef.name}</h1>
          <p className="cp-hero-sub">
            {loading ? 'Loading…' : `${totalDrugs} drug${totalDrugs === 1 ? '' : 's'} \u2022 ${classDef.subclasses.length} subclasses`}
          </p>
        </div>
      </div>

      <section className="cp-card mb-4" style={{ padding: 14 }}>
        <h2 className="cp-more-title" style={{ marginBottom: 10 }}>About {classDef.name}</h2>
        <NoteBlock classId={classDef.id} noteKey="class" label={classDef.name} parentLabel=""
          note={notes.class} drugs={ALL_DRUGS} loading={notesLoading} isAdmin={isAdmin} />
      </section>

      <h2 className="cp-more-title" style={{ margin: '18px 0 10px' }}>Subclasses and drugs</h2>
      <div className="cp-list">
        {groups.map(({ subclass, drugs }) => {
          const isOpen = openSubId === subclass.id;
          const SubIcon = subclassIcon(subclass, ClassIcon);
          return (
            <section key={subclass.id} id={subclass.id} className={`cp-card ${isOpen ? 'is-open' : ''}`}>
              <button type="button" onClick={() => toggleSub(subclass.id)} aria-expanded={isOpen} className="cp-row">
                <span className="cp-row-icon"><SubIcon className="w-7 h-7" /></span>
                <span className="cp-row-name">{subclass.name}</span>
                <span className="cp-row-count">{drugs.length} drug{drugs.length === 1 ? '' : 's'}</span>
                <ChevronRight className={`cp-row-chev ${isOpen ? 'is-open' : ''}`} />
              </button>
              {isOpen && (
                <div className="cp-card-body">
                  <div className="pt-3">
                    <NoteBlock classId={classDef.id} noteKey={subclass.id} label={subclass.name} parentLabel={classDef.name}
                      note={notes[subclass.id]} drugs={ALL_DRUGS} loading={notesLoading} isAdmin={isAdmin} />
                  </div>
                  <h3 className="text-sm font-bold text-drug-text mt-4 mb-1 flex items-center gap-1.5">
                    <Search className="w-4 h-4 text-primary-600" /> Drugs in this subclass
                  </h3>
                  {drugs.length === 0 ? (
                    <p className="px-3 py-2 text-xs text-drug-muted italic">No drugs added yet</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-1">
                      {drugs.map(d => <DrugRow key={d.id} drug={d} />)}
                    </div>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
