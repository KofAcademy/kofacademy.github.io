import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import vm from 'node:vm';

const rootDir = decodeURIComponent(new URL('..', import.meta.url).pathname).replace(
  /^\/([A-Za-z]:)/,
  '$1',
);

const legacyHtml = execFileSync('git', ['show', 'main:index.html'], {
  cwd: rootDir,
  encoding: 'utf8',
  maxBuffer: 10 * 1024 * 1024,
});

const lines = legacyHtml.split(/\r?\n/);

function evalExpression(code) {
  return vm.runInNewContext(`(${code.trim().replace(/;+$/, '')})`, Object.create(null));
}

// 1. Extract readings translation dictionaries (line 229: const readings=[enDict, esDict])
const readingsLine = lines.find((l) => l.startsWith('const readings='));
if (!readingsLine) throw new Error('Could not locate const readings= in legacy index.html');
const [readingsEn, readingsEs] = evalExpression(readingsLine.slice('const readings='.length));

mkdirSync(resolve(rootDir, 'public/i18n'), { recursive: true });
writeFileSync(
  resolve(rootDir, 'public/i18n/readings-en.json'),
  JSON.stringify(readingsEn),
  'utf8',
);
writeFileSync(
  resolve(rootDir, 'public/i18n/readings-es.json'),
  JSON.stringify(readingsEs),
  'utf8',
);

// 2. Extract data + names + projects + hints for PT, EN, ES
const dataLines = lines
  .map((text, idx) => ({ text, idx }))
  .filter(({ text }) => text.startsWith('const data=['));

if (dataLines.length !== 3) {
  throw new Error(`Expected 3 locale data blocks, found ${dataLines.length}`);
}

const localeBlocks = dataLines.map(({ idx }) => {
  const blockCode = [
    lines[idx],
    lines[idx + 1],
    lines[idx + 2],
    ';({ data, names })',
  ].join('\n');
  const { data, names } = vm.runInNewContext(blockCode, Object.create(null));

  const hintsLine = lines
    .slice(idx, idx + 30)
    .find((l) => l.startsWith('const hints='));
  if (!hintsLine) throw new Error(`Could not find hints near line ${idx}`);
  const hints = vm.runInNewContext(`${hintsLine}; hints`, Object.create(null));

  return { data, names, hints };
});

const [ptBlock, enBlock, esBlock] = localeBlocks;

const modules = [];
for (let i = 0; i < 16; i++) {
  const [slug, ptLessons] = ptBlock.data[i];
  const [, enLessons] = enBlock.data[i];
  const [, esLessons] = esBlock.data[i];

  modules.push({
    index: i,
    code: String(i).padStart(2, '0'),
    slug,
    titles: {
      pt: ptBlock.names[i],
      en: enBlock.names[i],
      es: esBlock.names[i],
    },
    hints: {
      pt: ptBlock.hints[i],
      en: enBlock.hints[i],
      es: esBlock.hints[i],
    },
    lessons: ptLessons.map(([file, ptTitle], lessonIndex) => ({
      id: `${slug}/${file}`,
      moduleIndex: i,
      moduleSlug: slug,
      order: lessonIndex,
      file,
      isExercise: file.includes('exercicios'),
      titles: {
        pt: ptTitle,
        en: enLessons[lessonIndex]?.[1] ?? ptTitle,
        es: esLessons[lessonIndex]?.[1] ?? ptTitle,
      },
    })),
  });
}

const [, ptProjects] = ptBlock.data[16];
const [, enProjects] = enBlock.data[16];
const [, esProjects] = esBlock.data[16];

const projects = ptProjects.map(([file, ptTitle], idx) => ({
  id: `projetos/${file}`,
  order: idx,
  code: String(idx + 1).padStart(2, '0'),
  file,
  titles: {
    pt: ptTitle,
    en: enProjects[idx]?.[1] ?? ptTitle,
    es: esProjects[idx]?.[1] ?? ptTitle,
  },
}));

// 3. Extract the 9 Fundamentals pilot units (PT, EN, ES)
const unitStartIndices = lines
  .map((l, idx) => (l.trim() === 'const units=[' ? idx : -1))
  .filter((idx) => idx >= 0);

if (unitStartIndices.length !== 3) {
  throw new Error(`Expected 3 units blocks, found ${unitStartIndices.length}`);
}

const [ptUnits, enUnits, esUnits] = unitStartIndices.map((startIdx) => {
  const endIdx = lines.findIndex((l, i) => i > startIdx && l.startsWith('const solved='));
  const blockCode = lines.slice(startIdx, endIdx).join('\n') + '\nunits';
  return vm.runInNewContext(blockCode, Object.create(null));
});

const wrapMain = (s) => `main() {\n    ${s.replaceAll('\n', '\n    ')}\n}`;
const buildLabSample = (code, i) => {
  switch (i) {
    case 0:
      return code;
    case 1:
      return `${code}\n${wrapMain('println(positivo(0))')}`;
    case 3:
    case 8: {
      const cut = code.indexOf(i === 3 ? 'println' : 'var notas');
      return `${code.slice(0, cut)}${wrapMain(code.slice(cut))}`;
    }
    case 4:
      return `record User(String name, Int age)\n${wrapMain('var pessoa = User("Ana", 21)\nprintln(pessoa.age())')}`;
    case 6:
      return wrapMain(
        `var idade = -1\ntry {\n    ${code.replaceAll('\n', '\n    ')}\n    println("Idade válida")\n} catch (String erro) {\n    println(erro)\n}`,
      );
    default:
      return wrapMain(code);
  }
};

const expectedOutputs = [
  'Olá, Kof!',
  'false',
  'Dentro',
  '5',
  '21',
  '12',
  'Idade inválida',
  '[1,2,3]',
  'Aprovado',
];

const fundamentalsChallenges = ptUnits.map((ptU, i) => {
  const enU = enUnits[i];
  const esU = esUnits[i];
  const lessonId = modules[0].lessons[i].id;
  return {
    index: i,
    exerciseId: `fundamentos-quiz-${i}`,
    lessonId,
    snippet: ptU[2],
    labStarterCode: buildLabSample(ptU[2], i),
    expectedSampleOutput: expectedOutputs[i],
    answerIndex: ptU[5],
    goal: { pt: ptU[0], en: enU[0], es: esU[0] },
    concept: { pt: ptU[1], en: enU[1], es: esU[1] },
    question: { pt: ptU[3], en: enU[3], es: esU[3] },
    options: { pt: ptU[4], en: enU[4], es: esU[4] },
    explanation: { pt: ptU[6], en: enU[6], es: esU[6] },
  };
});

const outCurriculum = resolve(rootDir, 'src/content/curriculum.json');
const outChallenges = resolve(rootDir, 'src/content/challenges.json');
mkdirSync(dirname(outCurriculum), { recursive: true });

writeFileSync(
  outCurriculum,
  JSON.stringify(
    {
      sourceRepo: 'https://github.com/lunalully/curso-completo-de-kof',
      sourceRawBase: 'https://raw.githubusercontent.com/lunalully/curso-completo-de-kof/main/',
      modules,
      projects,
    },
    null,
    2,
  ) + '\n',
  'utf8',
);

writeFileSync(outChallenges, JSON.stringify(fundamentalsChallenges, null, 2) + '\n', 'utf8');

console.log(
  `Extracted ${modules.length} modules, ${modules.reduce((acc, m) => acc + m.lessons.length, 0)} lessons, ${projects.length} projects, ${fundamentalsChallenges.length} challenges, EN keys=${Object.keys(readingsEn).length}, ES keys=${Object.keys(readingsEs).length}`,
);
