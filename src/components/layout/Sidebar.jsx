/**
 * Sidebar - Linear-inspired navigation sidebar
 */

import React from 'react';
import { useI18n } from '../../hooks/useI18n.js';
import { NAV_SECTIONS, NAV_ITEMS } from '../../config/navigation.js';
import * as LucideIcons from 'lucide-react';

const iconMap = {
  MessageSquare: LucideIcons.MessageSquare,
  MessagesSquare: LucideIcons.MessagesSquare,
  Workflow: LucideIcons.Workflow,
  FileText: LucideIcons.FileText,
  Boxes: LucideIcons.Boxes,
  Settings: LucideIcons.Settings,
};

export default function Sidebar({ activeView, onNavigate }) {
  const { t } = useI18n();

  return (
    <aside className="sidebar">
      {/* Branding */}
      <div className="sidebar-brand">
        <LucideIcons.Shield size={20} strokeWidth={1.6} className="sidebar-brand-icon" />
        <span className="sidebar-brand-text">OmniSec</span>
      </div>

      {/* Navigation sections */}
      {NAV_SECTIONS.map((section) => {
        const items = NAV_ITEMS.filter((i) => i.section === section.id);
        if (items.length === 0) return null;
        const Icon = iconMap[items[0].icon];

        return (
          <div key={section.id} className="sidebar-section">
            <span className="sidebar-section-label">{t(section.labelKey)}</span>
            <nav className="sidebar-nav">
              {items.map((item) => {
                const ItemIcon = iconMap[item.icon] || LucideIcons.Circle;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    className={`sidebar-nav-item${isActive ? ' active' : ''}`}
                    onClick={() => onNavigate(item.id)}
                  >
                    <ItemIcon size={16} strokeWidth={1.6} />
                    <span>{t(item.labelKey)}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        );
      })}
    </aside>
  );
}