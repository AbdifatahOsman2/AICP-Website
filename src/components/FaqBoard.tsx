'use client';

import React, { useEffect, useState } from 'react';
import type { FaqViewCategory } from '@/lib/faqCatalog';
import { isCmsPreviewFrame } from './cmsPreviewMode';

function answerHasMarkup(answer: string): boolean {
  return /<[a-z][\s\S]*>/i.test(answer);
}

function openFaqEditor(
  event: React.MouseEvent,
  regionId: string,
  data: Record<string, unknown>,
) {
  event.preventDefault();
  event.stopPropagation();
  window.parent.postMessage(
    { type: 'cms:edit', regionId, data },
    window.location.origin,
  );
}

export function FaqBoard({ categories }: { categories: FaqViewCategory[] }) {
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    setEditing(isCmsPreviewFrame());
  }, []);

  return (
    <div className={editing ? 'faq-board is-editing' : 'faq-board'}>
      {categories.map(category => (
        <div key={category.id} className="faq-category">
          <div className="faq-category-header">
            <div className="faq-category-icon">
              <i className={category.icon}></i>
            </div>
            <h2 className="faq-category-title">{category.title}</h2>
          </div>
          {category.items.map(item => (
            <details key={item.id} className="faq-item">
              <summary className="faq-question">
                <span className="faq-question-text">{item.question}</span>
                {editing ? (
                  <button
                    type="button"
                    className="faq-edit-btn"
                    onClick={event => openFaqEditor(event, `faq:${item.id}`, {
                      category: category.title,
                      question: item.question,
                      answer: item.answer,
                      order: item.order,
                      published: true,
                      builtin: item.builtin,
                    })}
                  >
                    <i className="fas fa-pen" /> Edit
                  </button>
                ) : null}
              </summary>
              {answerHasMarkup(item.answer) ? (
                <div
                  className="faq-answer"
                  dangerouslySetInnerHTML={{ __html: item.answer }}
                />
              ) : (
                <div className="faq-answer">
                  <p>{item.answer}</p>
                </div>
              )}
            </details>
          ))}
          {editing ? (
            <button
              type="button"
              className="faq-add-btn"
              aria-label={`Add a question to ${category.title}`}
              onClick={event => openFaqEditor(event, `faq:new:${category.id}`, {
                category: category.title,
                question: '',
                answer: '',
                order: category.items.length,
                published: true,
                builtin: false,
              })}
            >
              <i className="fas fa-plus" />
            </button>
          ) : null}
        </div>
      ))}
    </div>
  );
}
