// Translates the visual UML model into compilable-shaped Java source.

const VIS_KEYWORD = {
  '+': 'public',
  '-': 'private',
  '#': 'protected',
  '~': '', // package-private has no keyword
};

const DEFAULT_RETURN = {
  int: '0',
  long: '0L',
  short: '0',
  byte: '0',
  double: '0.0',
  float: '0.0f',
  boolean: 'false',
  char: "'\\0'",
  void: null,
  String: 'null',
};

function returnStatementFor(type) {
  if (!type || type === 'void') return '';
  if (type in DEFAULT_RETURN && DEFAULT_RETURN[type] !== null) {
    return `        return ${DEFAULT_RETURN[type]};\n`;
  }
  // Unknown / custom reference type -> default to null
  return `        return null;\n`;
}

function fieldLine(attr) {
  const vis = VIS_KEYWORD[attr.visibility] ?? '';
  const type = attr.type?.trim() || 'Object';
  const name = attr.name?.trim() || 'field';
  return `    ${vis ? vis + ' ' : ''}${type} ${name};`;
}

function paramList(params) {
  return (params || [])
    .filter((p) => p.name)
    .map((p) => `${p.type?.trim() || 'Object'} ${p.name.trim()}`)
    .join(', ');
}

function methodBlock(method) {
  const vis = VIS_KEYWORD[method.visibility] ?? '';
  const type = method.returnType?.trim() || 'void';
  const name = method.name?.trim() || 'method';
  const params = paramList(method.params);
  const signature = `    ${vis ? vis + ' ' : ''}${type} ${name}(${params})`;
  const body = returnStatementFor(type);
  return `${signature} {\n${body}    }`;
}

// relations: { id, fromId, toId, kind } where kind in
// 'inheritance' | 'realization' | 'composition' | 'aggregation' | 'association'
export function generateClass(cls, allClasses, relations) {
  const parentRel = relations.find(
    (r) => r.fromId === cls.id && (r.kind === 'inheritance' || r.kind === 'realization')
  );
  const parent = parentRel ? allClasses.find((c) => c.id === parentRel.toId) : null;

  const holdsRel = relations.filter(
    (r) => r.fromId === cls.id && (r.kind === 'composition' || r.kind === 'aggregation')
  );
  const associations = relations.filter((r) => r.fromId === cls.id && r.kind === 'association');

  const relationFields = [...holdsRel, ...associations].map((r) => {
    const target = allClasses.find((c) => c.id === r.toId);
    if (!target) return '';
    const fieldName = target.name.charAt(0).toLowerCase() + target.name.slice(1);
    const isMulti = r.kind === 'aggregation' || r.kind === 'association';
    return isMulti
      ? `    private java.util.List<${target.name}> ${fieldName}List = new java.util.ArrayList<>();`
      : `    private ${target.name} ${fieldName};`;
  });

  const fields = (cls.attrs || []).map(fieldLine);
  const methods = (cls.methods || []).map(methodBlock);

  const extendsClause = parent ? ` extends ${parent.name}` : '';
  const classKeyword = cls.isInterface ? 'interface' : cls.isAbstract ? 'abstract class' : 'class';

  const bodyParts = [];
  if (fields.length || relationFields.length) {
    bodyParts.push([...fields, ...relationFields].filter(Boolean).join('\n'));
  }
  if (methods.length) {
    bodyParts.push(methods.join('\n\n'));
  }
  const body = bodyParts.join('\n\n');

  return `public ${classKeyword} ${cls.name}${extendsClause} {\n${body ? '\n' + body + '\n' : ''}}\n`;
}

export function generateAllJava(classes, relations) {
  return classes.map((cls) => ({
    id: cls.id,
    filename: `${cls.name || 'Untitled'}.java`,
    source: generateClass(cls, classes, relations),
  }));
}
