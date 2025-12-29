import React from 'react';
import { TrendingUp } from 'lucide-react';
import { CATEGORIES } from '../constants';

export default function CategoryStats({ tasks, categoryFilter, setCategoryFilter }){
  const stats = CATEGORIES.map(cat => ({ ...cat, count: tasks.filter(t=> t.category===cat.id && !t.completed).length }));
  return (
    <div>
      <h3 className="section-title"><TrendingUp/> Categories</h3>
      <div className="category-grid">
        {stats.map(s => (
          <div key={s.id} className={`category-card ${categoryFilter===s.id ? 'selected' : ''}`} onClick={()=> setCategoryFilter(categoryFilter===s.id ? 'all' : s.id)}>
                      { /* render category icon component properly */ }
          <div className="category-icon">{(() => { const Icon = s.icon; return Icon ? <Icon size={20}/> : null; })()}</div>
            <div className="category-count">{s.count}</div>
            <div className="category-name">{s.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
