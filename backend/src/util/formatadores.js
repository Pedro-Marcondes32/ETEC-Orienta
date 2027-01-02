// Converte os nomes das colunas do banco (snake_case) para o
// formato que o front React já usa (camelCase).
function formatarCurso(linha, grade = [], depoimentos = []) {
  return {
    id: linha.id,
    slug: linha.slug,
    nome: linha.nome,
    nomeCompleto: linha.nome_completo,
    grupo: linha.grupo,
    modalidade: linha.modalidade,
    eixo: linha.eixo,
    periodo: linha.periodo,
    vagas: linha.vagas,
    duracao: linha.duracao_texto,
    duracaoSemestres: linha.duracao_semestres,
    requisito: linha.requisito,
    local: linha.local,
    foco: linha.foco,
    descricao: linha.descricao,
    concorrencia: linha.concorrencia_texto,
    candidatosVaga: linha.candidatos_por_vaga,
    notaAlta: linha.nota_alta,
    notaMedia: linha.nota_media,
    ofertaAlternada: Boolean(linha.oferta_alternada),
    status: linha.status,
    ordemExibicao: linha.ordem_exibicao,
    grade,
    depoimentos,
    criadoEm: linha.criado_em,
    atualizadoEm: linha.atualizado_em,
  };
}

function formatarGrade(linha) {
  return {
    id: linha.id,
    modulo: linha.modulo,
    materia: linha.materia,
    cargaHoraria: linha.carga_horaria,
    ordem: linha.ordem,
  };
}

function formatarDepoimento(linha) {
  return {
    id: linha.id,
    autor: linha.autor,
    cursoId: linha.curso_id,
    cursoSlug: linha.curso_slug || null,
    cursoNome: linha.curso_nome || null,
    texto: linha.texto,
    status: linha.status,
    motivoRecusa: linha.motivo_recusa || '',
    exemploFicticio: Boolean(linha.exemplo_ficticio),
    enviadoEm: linha.enviado_em,
    moderadoEm: linha.moderado_em,
    moderadoPorId: linha.moderado_por_id,
  };
}

function formatarTeste(linha, respostas = []) {
  return {
    id: linha.id,
    data: linha.realizado_em,
    realizadoEm: linha.realizado_em,
    cursoId: linha.curso_recomendado_id,
    cursoSlug: linha.curso_slug || null,
    cursoNome: linha.curso_recomendado_nome,
    compatibilidade: linha.compatibilidade,
    exemplo: Boolean(linha.exemplo),
    respostas,
  };
}

module.exports = { formatarCurso, formatarGrade, formatarDepoimento, formatarTeste };
