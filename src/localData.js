import { apiFetch } from './session.js';
const endpoint = 'http://localhost:8011/api/local/data';

class Query {
  constructor(table) {
    this.request = { table, operation: 'select', columns: '*', filters: [] };
  }

  select(columns = '*') {
    this.request.columns = columns;
    return this;
  }

  write(operation, values) {
    Object.assign(this.request, { operation, values });
    return this;
  }

  insert(values) { return this.write('insert', values); }
  update(values) { return this.write('update', values); }
  delete() { return this.write('delete', null); }

  upsert(values, options = {}) {
    this.request.conflict = options.onConflict;
    return this.write('upsert', values);
  }

  eq(field, value) {
    this.request.filters.push(['eq', field, value]);
    return this;
  }

  neq(field, value) {
    this.request.filters.push(['neq', field, value]);
    return this;
  }

  order(field, { ascending = true } = {}) {
    this.request.sort = [field, !ascending];
    return this;
  }

  limit(maximum) { this.request.limit = maximum; return this; }
  single() { this.cardinality = 'one'; return this; }
  maybeSingle() { this.cardinality = 'optional'; return this; }

  async execute() {
    try {
      const response = await apiFetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.request)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(JSON.stringify(result.detail));
      if (!this.cardinality) return { data: result, error: null };
      if (result.length === 1 || (result.length === 0 && this.cardinality === 'optional')) {
        return { data: result[0] ?? null, error: null };
      }
      return { data: null, error: { code: 'ROW_COUNT', message: 'Expected a single record' } };
    } catch (error) {
      return { data: null, error };
    }
  }

  then(resolve, reject) { return this.execute().then(resolve, reject); }
}

export const db = { from: table => new Query(table) };

