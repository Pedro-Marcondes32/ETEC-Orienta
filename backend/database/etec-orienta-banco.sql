-- ============================================================
-- ETEC-Orienta — banco de dados MySQL / MariaDB (XAMPP)
-- ------------------------------------------------------------
-- Como usar: abra o phpMyAdmin (http://localhost/phpmyadmin),
-- clique na aba "SQL", cole este arquivo inteiro e clique em
-- "Executar". Ele cria o banco etec_orienta, todas as tabelas
-- e já popula com os dados atuais do site (cursos, quiz,
-- depoimentos e testes de exemplo).
--
-- Pode executar de novo sem erro: as tabelas usam
-- IF NOT EXISTS e os dados iniciais usam ON DUPLICATE KEY
-- UPDATE (rodar de novo restaura os valores iniciais do seed).
-- ============================================================

-- Garante que os acentos do script sejam lidos em UTF-8,
-- mesmo se o cliente estiver configurado em outro charset.
SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS etec_orienta
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE etec_orienta;

-- ------------------------------------------------------------
-- administradores: quem entra no painel admin (/login).
-- A senha NUNCA fica em texto puro: senha_hash guarda o hash
-- gerado pelo backend (ex.: bcrypt). Nenhum admin é criado
-- aqui — veja o exemplo comentado no fim do arquivo.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS administradores (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome          VARCHAR(120) NOT NULL,
  email         VARCHAR(190) NOT NULL,
  senha_hash    VARCHAR(255) NOT NULL,
  ativo         TINYINT(1)   NOT NULL DEFAULT 1,
  ultimo_login_em DATETIME   NULL,
  criado_em     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
                             ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_administradores_email (email)
) ENGINE = InnoDB;

-- ------------------------------------------------------------
-- configuracoes: dados institucionais e textos do site em
-- chave/valor, para editar sem mexer no código.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS configuracoes (
  chave         VARCHAR(80)  NOT NULL,
  valor         TEXT         NULL,
  descricao     VARCHAR(255) NULL,
  atualizado_em DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
                             ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (chave)
) ENGINE = InnoDB;

-- ------------------------------------------------------------
-- cursos: os cursos da ETEC MAM. status 'rascunho' tira o
-- curso do site público, do quiz, do comparador e do
-- simulador (igual ao painel admin de hoje).
-- concorrencia_texto/candidatos_por_vaga/nota_alta/nota_media
-- são valores ilustrativos de demonstração, como no site.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cursos (
  id                  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug                VARCHAR(120) NOT NULL,
  nome                VARCHAR(160) NOT NULL,
  nome_completo       VARCHAR(255) NOT NULL,
  grupo               VARCHAR(80)  NOT NULL,
  modalidade          VARCHAR(160) NOT NULL,
  eixo                VARCHAR(120) NULL,
  periodo             VARCHAR(80)  NOT NULL,
  vagas               SMALLINT UNSIGNED NULL,
  duracao_texto       VARCHAR(120) NOT NULL,
  duracao_semestres   SMALLINT UNSIGNED NULL,
  requisito           VARCHAR(255) NOT NULL,
  local               VARCHAR(160) NULL,
  foco                TEXT         NOT NULL,
  descricao           TEXT         NOT NULL,
  concorrencia_texto  VARCHAR(120) NULL,
  candidatos_por_vaga DECIMAL(5,2) NULL,
  nota_alta           SMALLINT UNSIGNED NULL,
  nota_media          SMALLINT UNSIGNED NULL,
  oferta_alternada    TINYINT(1)   NOT NULL DEFAULT 0,
  status              ENUM('publicado', 'rascunho') NOT NULL DEFAULT 'publicado',
  ordem_exibicao      INT          NOT NULL DEFAULT 0,
  criado_em           DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
                                   ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_cursos_slug (slug),
  KEY idx_cursos_status_ordem (status, ordem_exibicao),
  KEY idx_cursos_grupo (grupo),
  CONSTRAINT chk_cursos_vagas CHECK (vagas IS NULL OR vagas > 0),
  CONSTRAINT chk_cursos_semestres CHECK (duracao_semestres IS NULL OR duracao_semestres > 0),
  CONSTRAINT chk_cursos_candidatos CHECK (candidatos_por_vaga IS NULL OR candidatos_por_vaga >= 0),
  CONSTRAINT chk_cursos_notas CHECK (
    (nota_alta IS NULL OR nota_alta BETWEEN 0 AND 100) AND
    (nota_media IS NULL OR nota_media BETWEEN 0 AND 100)
  )
) ENGINE = InnoDB;

-- ------------------------------------------------------------
-- grade_curricular: matérias de cada curso (módulo, matéria
-- e carga horária como texto livre, igual ao formulário do
-- admin: ex. '1º Módulo', 'Banco de Dados', '80h').
-- Sem grade cadastrada, a página do curso mostra
-- "Foco e Estrutura", como hoje. Excluir o curso apaga a grade.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS grade_curricular (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  curso_id      INT UNSIGNED NOT NULL,
  modulo        VARCHAR(80)  NOT NULL,
  materia       VARCHAR(160) NOT NULL,
  carga_horaria VARCHAR(50)  NULL,
  ordem         INT          NOT NULL DEFAULT 0,
  criado_em     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
                             ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_grade_curso_ordem (curso_id, ordem),
  CONSTRAINT fk_grade_curso FOREIGN KEY (curso_id)
    REFERENCES cursos (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB;

-- ------------------------------------------------------------
-- perguntas: perguntas do Quiz Vocacional, na ordem do admin
-- (setas ↑↓). status 'inativa' tira a pergunta do quiz.
-- A ordem não é UNIQUE de propósito: reordenar troca valores
-- e o MySQL não adia a checagem de unicidade.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS perguntas (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  texto         VARCHAR(500) NOT NULL,
  ordem         INT          NOT NULL DEFAULT 0,
  status        ENUM('ativa', 'inativa') NOT NULL DEFAULT 'ativa',
  criado_em     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
                             ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_perguntas_status_ordem (status, ordem)
) ENGINE = InnoDB;

-- ------------------------------------------------------------
-- alternativas: opções de resposta de cada pergunta.
-- Excluir a pergunta apaga as alternativas (e as pontuações).
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS alternativas (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  pergunta_id   INT UNSIGNED NOT NULL,
  texto         VARCHAR(500) NOT NULL,
  ordem         INT          NOT NULL DEFAULT 0,
  criado_em     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
                             ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_alternativas_pergunta_ordem (pergunta_id, ordem),
  CONSTRAINT fk_alternativas_pergunta FOREIGN KEY (pergunta_id)
    REFERENCES perguntas (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB;

-- ------------------------------------------------------------
-- alternativa_pontuacoes: quantos pontos cada alternativa
-- soma para cada curso. Uma alternativa pode pontuar para
-- vários cursos (pontuação principal + secundárias) e um
-- curso pode receber pontos de várias alternativas.
-- Excluir curso ou alternativa apaga as pontuações ligadas.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS alternativa_pontuacoes (
  alternativa_id INT UNSIGNED NOT NULL,
  curso_id       INT UNSIGNED NOT NULL,
  peso           DECIMAL(5,2) NOT NULL DEFAULT 1,
  PRIMARY KEY (alternativa_id, curso_id),
  KEY idx_pontuacoes_curso (curso_id),
  CONSTRAINT fk_pontuacoes_alternativa FOREIGN KEY (alternativa_id)
    REFERENCES alternativas (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_pontuacoes_curso FOREIGN KEY (curso_id)
    REFERENCES cursos (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_pontuacoes_peso CHECK (peso > 0)
) ENGINE = InnoDB;

-- ------------------------------------------------------------
-- depoimentos: enviados pelo site (entram 'pendente') e
-- moderados no admin. Aprovado aparece na página do curso.
-- exemplo_ficticio marca os depoimentos de demonstração.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS depoimentos (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  curso_id         INT UNSIGNED NOT NULL,
  autor            VARCHAR(160) NOT NULL,
  texto            TEXT         NOT NULL,
  status           ENUM('pendente', 'aprovado', 'recusado')
                                NOT NULL DEFAULT 'pendente',
  motivo_recusa    VARCHAR(500) NULL,
  exemplo_ficticio TINYINT(1)   NOT NULL DEFAULT 0,
  enviado_em       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  moderado_em      DATETIME     NULL,
  moderado_por_id  INT UNSIGNED NULL,
  criado_em        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
                                ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_depoimentos_status_enviado (status, enviado_em),
  KEY idx_depoimentos_curso_status (curso_id, status),
  CONSTRAINT fk_depoimentos_curso FOREIGN KEY (curso_id)
    REFERENCES cursos (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_depoimentos_moderador FOREIGN KEY (moderado_por_id)
    REFERENCES administradores (id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE = InnoDB;

-- ------------------------------------------------------------
-- testes: cada Quiz Vocacional concluído (relatório do
-- admin). exemplo = 1 são os testes de demonstração.
-- curso_recomendado_nome é uma cópia do nome na época do
-- teste: se o curso for excluído depois, o teste antigo
-- continua no relatório (o id vira NULL).
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS testes (
  id                       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  curso_recomendado_id     INT UNSIGNED NULL,
  curso_recomendado_nome   VARCHAR(160) NOT NULL,
  compatibilidade          TINYINT UNSIGNED NOT NULL,
  exemplo                  TINYINT(1)   NOT NULL DEFAULT 0,
  realizado_em             DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  criado_em                DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_testes_realizado (realizado_em),
  KEY idx_testes_curso (curso_recomendado_id),
  CONSTRAINT fk_testes_curso FOREIGN KEY (curso_recomendado_id)
    REFERENCES cursos (id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_testes_compatibilidade
    CHECK (compatibilidade BETWEEN 0 AND 100)
) ENGINE = InnoDB;

-- ------------------------------------------------------------
-- teste_respostas: o que a pessoa respondeu em cada
-- pergunta. pergunta_texto/alternativa_texto são cópias
-- (snapshot) dos textos na época: editar ou excluir a
-- pergunta depois não quebra o relatório antigo
-- (pergunta_id/alternativa_id viram NULL).
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS teste_respostas (
  id                INT UNSIGNED NOT NULL AUTO_INCREMENT,
  teste_id          INT UNSIGNED NOT NULL,
  pergunta_id       INT UNSIGNED NULL,
  alternativa_id    INT UNSIGNED NULL,
  ordem             INT          NOT NULL DEFAULT 0,
  pergunta_texto    VARCHAR(500) NOT NULL,
  alternativa_texto VARCHAR(500) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_respostas_teste_ordem (teste_id, ordem),
  CONSTRAINT fk_respostas_teste FOREIGN KEY (teste_id)
    REFERENCES testes (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_respostas_pergunta FOREIGN KEY (pergunta_id)
    REFERENCES perguntas (id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_respostas_alternativa FOREIGN KEY (alternativa_id)
    REFERENCES alternativas (id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE = InnoDB;

-- ============================================================
-- DADOS INICIAIS (seed) — gerados a partir de src/dados/
-- ============================================================

-- Dados institucionais (editáveis pelo painel no futuro)
INSERT INTO configuracoes (chave, valor, descricao) VALUES
  ('instituicao_nome', 'ETEC Monsenhor Antônio Magliano (ETEC MAM)', 'Nome oficial da escola'),
  ('instituicao_mantenedora', 'Centro Paula Souza (CPS) · Governo do Estado de São Paulo · ensino público e gratuito', 'Instituição mantenedora'),
  ('instituicao_endereco_sede', 'Praça Dr. Martinho Funchal de Barros, 277 – Bairro Williams, Garça/SP – CEP 17402-059', 'Endereço da sede'),
  ('instituicao_endereco_extensao', 'Fatec Garça (Deputado Julio Julinho Marcondes de Moura) – Av. Presidente Vargas, 2331 – Vila José Ribeiro, Garça/SP – CEP 17404-500', 'Endereço da extensão AMS (Fatec Garça)'),
  ('instituicao_telefones', '(14) 3471-0099 / (14) 3406-5870', 'Telefones de contato'),
  ('instituicao_emails', 'e088dir@cps.sp.gov.br (Direção) · e088acad@cps.sp.gov.br (Secretaria Acadêmica)', 'E-mails de contato'),
  ('instituicao_site', 'etecmam.cps.sp.gov.br', 'Site oficial'),
  ('instituicao_ingresso', 'Processo seletivo semestral (Vestibulinho Etec)', 'Forma de ingresso')
ON DUPLICATE KEY UPDATE valor = VALUES(valor), descricao = VALUES(descricao);

-- Os 14 cursos reais da ETEC MAM (concorrência e notas são ilustrativos, como no site)
INSERT INTO cursos
  (id, slug, nome, nome_completo, grupo, modalidade, eixo, periodo, vagas,
   duracao_texto, duracao_semestres, requisito, local, foco, descricao,
   concorrencia_texto, candidatos_por_vaga, nota_alta, nota_media,
   oferta_alternada, status, ordem_exibicao)
VALUES
  (1, 'ensino-medio-linguagens', 'Ensino Médio · Linguagens', 'Ensino Médio com Itinerário Formativo de Linguagens e suas Tecnologias', 'Ensino Médio e Integrados', 'Ensino Médio (Itinerário Formativo)', 'Linguagens e suas Tecnologias', 'Manhã', 40, '3 anos', 6, 'Ensino Fundamental completo', NULL, 'Aprofundamento em comunicação, expressão artística, literatura, línguas estrangeiras e produção textual.', 'Você gosta de ler, escrever, se expressar e se comunicar, e quer aprofundar linguagens e artes durante o Ensino Médio.', '2,1 candidatos/vaga (ilustrativo)', 2.1, 38, 31, 0, 'publicado', 1),
  (2, 'desenvolvimento-de-sistemas-mtec-pi', 'Desenvolvimento de Sistemas (M-Tec-PI)', 'Ensino Médio com Habilitação Profissional de Técnico em Desenvolvimento de Sistemas (M-Tec-PI)', 'Ensino Médio e Integrados', 'Ensino Médio Integrado ao Técnico (Período Integral)', 'Informação e Comunicação', 'Integral (Manhã e Tarde)', 40, '3 anos', 6, 'Ensino Fundamental completo', NULL, 'Lógica de programação, desenvolvimento web e mobile, banco de dados, engenharia de software e infraestrutura de TI.', 'Você gosta de lógica, de criar soluções no computador e de testar até funcionar. Prefere desafios práticos com resultado visível e topa o período integral.', '4,5 candidatos/vaga (ilustrativo)', 4.5, 45, 40, 0, 'publicado', 2),
  (3, 'desenvolvimento-de-sistemas-ams', 'Desenvolvimento de Sistemas (AMS)', 'Ensino Médio com Habilitação Profissional de Técnico em Desenvolvimento de Sistemas (M-Tec - AMS)', 'Ensino Médio e Integrados', 'Articulado Médio-Técnico-Superior (AMS)', 'Informação e Comunicação', 'Tarde', 40, '3 anos (ETEC) + 2 anos opcionais na Fatec Garça', 6, 'Ensino Fundamental completo', 'Aulas na extensão Fatec Garça', 'Programação, análise de sistemas, modelagem de dados e integração direta com o ensino superior tecnológico.', 'Você quer programar e já pensa em seguir para a faculdade: no AMS, ao concluir, você pode ingressar direto no ensino superior da Fatec Garça, sem vestibular.', '4,2 candidatos/vaga (ilustrativo)', 4.2, 44, 39, 0, 'publicado', 3),
  (4, 'eletronica-mtec-n', 'Eletrônica (M-Tec-N)', 'Ensino Médio com Habilitação Profissional de Técnico em Eletrônica (M-Tec-N)', 'Ensino Médio e Integrados', 'Ensino Médio Integrado ao Técnico (Noturno)', 'Controle e Processos Industriais', 'Noite', 40, '3 anos', 6, 'Ensino Fundamental completo', NULL, 'Circuitos elétricos e eletrônicos, microcontroladores, automação, manutenção de equipamentos e sistemas digitais.', 'Você curte entender como os aparelhos funcionam por dentro, montar circuitos e mexer com eletrônica e automação.', '2,6 candidatos/vaga (ilustrativo)', 2.6, 40, 33, 0, 'publicado', 4),
  (5, 'mecatronica-ams', 'Mecatrônica (AMS)', 'Ensino Médio com Habilitação Profissional de Técnico em Mecatrônica (M-Tec - AMS)', 'Ensino Médio e Integrados', 'Articulado Médio-Técnico-Superior (AMS)', 'Controle e Processos Industriais', 'Manhã', 40, '3 anos (ETEC) + continuidade no ensino superior', 6, 'Ensino Fundamental completo', NULL, 'Integração entre mecânica, eletrônica e computação; robótica industrial, automação de processos e controle.', 'Você gosta de robótica e de juntar mecânica, eletrônica e computação para fazer máquinas e processos funcionarem sozinhos.', '3,4 candidatos/vaga (ilustrativo)', 3.4, 43, 37, 0, 'publicado', 5),
  (6, 'administracao', 'Administração', 'Técnico em Administração', 'Técnicos Noturnos', 'Ensino Técnico (Modular/Subsequente)', 'Gestão e Negócios', 'Noite', 40, '3 semestres (1 ano e meio)', 3, 'Ensino Médio concluído ou cursando a partir da 2ª série', NULL, 'Gestão financeira, recursos humanos, logística, marketing, empreendedorismo e rotinas administrativas.', 'Você gosta de organizar, lidar com pessoas e fazer as coisas acontecerem no prazo. Tem perfil de liderança e visão do todo.', '3,2 candidatos/vaga (ilustrativo)', 3.2, 42, 35, 0, 'publicado', 6),
  (7, 'defesa-civil', 'Defesa Civil', 'Técnico em Defesa Civil', 'Técnicos Noturnos', 'Ensino Técnico (Modular/Subsequente)', 'Ambiente e Saúde', 'Noite', 40, '3 semestres (1 ano e meio)', 3, 'Ensino Médio concluído ou cursando a partir da 2ª série', NULL, 'Prevenção e gerenciamento de riscos e desastres, mapeamento de áreas vulneráveis, primeiros socorros e proteção comunitária.', 'Você quer proteger pessoas e comunidades, prevenir desastres e agir bem em situações de emergência.', '1,9 candidatos/vaga (ilustrativo)', 1.9, 36, 29, 0, 'publicado', 7),
  (8, 'enfermagem', 'Enfermagem', 'Técnico em Enfermagem', 'Técnicos Noturnos', 'Ensino Técnico (Modular/Subsequente)', 'Ambiente e Saúde', 'Noite', 40, '4 semestres (2 anos)', 4, 'Ensino Médio concluído ou cursando a partir da 2ª série', NULL, 'Assistência à saúde, cuidados clínicos e hospitalares, biossegurança, saúde coletiva e estágios supervisionados.', 'Você gosta de cuidar de pessoas e quer trabalhar na área da saúde, com prática em ambiente hospitalar.', '3,8 candidatos/vaga (ilustrativo)', 3.8, 43, 37, 0, 'publicado', 8),
  (9, 'informatica', 'Informática', 'Técnico em Informática', 'Técnicos Noturnos', 'Ensino Técnico (Modular/Subsequente)', 'Informação e Comunicação', 'Noite', 40, '3 semestres (1 ano e meio)', 3, 'Ensino Médio concluído ou cursando a partir da 2ª série', NULL, 'Suporte técnico, manutenção de computadores, redes de computadores, sistemas operacionais e noções de desenvolvimento.', 'Você curte computadores por dentro e por fora: montar, consertar, configurar redes e resolver problemas de TI.', '2,9 candidatos/vaga (ilustrativo)', 2.9, 41, 34, 0, 'publicado', 9),
  (10, 'mecanica', 'Mecânica', 'Técnico em Mecânica', 'Técnicos Noturnos', 'Ensino Técnico (Modular/Subsequente)', 'Controle e Processos Industriais', 'Noite', 40, '3 semestres (1 ano e meio)', 3, 'Ensino Médio concluído ou cursando a partir da 2ª série', NULL, 'Projetos mecânicos, usinagem, metrologia, manutenção industrial, processos de fabricação e desenho técnico (CAD).', 'Você gosta de máquinas, desenho técnico e de ver peças e projetos saírem do papel na indústria.', '2,7 candidatos/vaga (ilustrativo)', 2.7, 40, 33, 0, 'publicado', 10),
  (11, 'seguranca-do-trabalho', 'Segurança do Trabalho', 'Técnico em Segurança do Trabalho', 'Técnicos Noturnos', 'Ensino Técnico (Modular/Subsequente)', 'Ambiente e Saúde', 'Noite', 40, '3 semestres (1 ano e meio)', 3, 'Ensino Médio concluído ou cursando a partir da 2ª série', NULL, 'Normas Regulamentadoras (NRs), prevenção de acidentes, ergonomia, higiene ocupacional e gestão de saúde no trabalho.', 'Você é atento a riscos e regras e quer garantir que todo mundo trabalhe com segurança e saúde.', '2,3 candidatos/vaga (ilustrativo)', 2.3, 38, 31, 0, 'publicado', 11),
  (12, 'eletronica-modular', 'Eletrônica (Modular)', 'Técnico em Eletrônica (Modular Noturno)', 'Ofertas Alternadas', 'Ensino Técnico (Modular/Subsequente) · oferta alternada', 'Controle e Processos Industriais', 'Noite', NULL, 'Conforme edital do Vestibulinho', NULL, 'Ensino Médio concluído ou cursando a partir da 2ª série', NULL, 'Circuitos, telecomunicações e manutenção eletrônica.', 'Você curte circuitos e telecomunicações e quer se formar técnico em eletrônica no período noturno.', 'Conforme edital (ilustrativo)', NULL, 39, 32, 1, 'publicado', 12),
  (13, 'marketing', 'Marketing', 'Técnico em Marketing (Modular Noturno)', 'Ofertas Alternadas', 'Ensino Técnico (Modular/Subsequente) · oferta alternada', 'Gestão e Negócios', 'Noite', NULL, 'Conforme edital do Vestibulinho', NULL, 'Ensino Médio concluído ou cursando a partir da 2ª série', NULL, 'Pesquisa de mercado, branding, vendas e marketing digital.', 'Você gosta de comunicação, redes sociais, marcas e de entender o que faz as pessoas comprarem.', 'Conforme edital (ilustrativo)', NULL, 39, 32, 1, 'publicado', 13),
  (14, 'higiene-ocupacional', 'Higiene Ocupacional (Especialização)', 'Especialização Pós-Técnica em Higiene Ocupacional', 'Ofertas Alternadas', 'Especialização Técnica (Pós-Técnico) · oferta alternada', 'Ambiente e Saúde', 'Conforme edital do Vestibulinho', NULL, 'Conforme edital do Vestibulinho', NULL, 'Diploma de curso técnico em área correlata (especialmente Segurança do Trabalho)', NULL, 'Avaliação e controle de agentes ambientais no trabalho, para técnicos já formados.', 'Você já é técnico e quer se especializar na avaliação e no controle de agentes ambientais no ambiente de trabalho.', 'Conforme edital (ilustrativo)', NULL, 37, 30, 1, 'publicado', 14)
ON DUPLICATE KEY UPDATE
  slug = VALUES(slug), nome = VALUES(nome), nome_completo = VALUES(nome_completo),
  grupo = VALUES(grupo), modalidade = VALUES(modalidade), eixo = VALUES(eixo),
  periodo = VALUES(periodo), vagas = VALUES(vagas),
  duracao_texto = VALUES(duracao_texto), duracao_semestres = VALUES(duracao_semestres),
  requisito = VALUES(requisito), local = VALUES(local), foco = VALUES(foco),
  descricao = VALUES(descricao), concorrencia_texto = VALUES(concorrencia_texto),
  candidatos_por_vaga = VALUES(candidatos_por_vaga), nota_alta = VALUES(nota_alta),
  nota_media = VALUES(nota_media), oferta_alternada = VALUES(oferta_alternada),
  status = VALUES(status), ordem_exibicao = VALUES(ordem_exibicao);

-- As 10 perguntas do Quiz Vocacional
INSERT INTO perguntas (id, texto, ordem, status) VALUES
  (1, 'Qual matéria você mais curte na escola?', 1, 'ativa'),
  (2, 'Num sábado livre, o que você prefere fazer?', 2, 'ativa'),
  (3, 'Quando você precisa resolver um problema em grupo, qual papel prefere assumir?', 3, 'ativa'),
  (4, 'Como você lida com um problema difícil?', 4, 'ativa'),
  (5, 'Qual ambiente de trabalho combina mais com você?', 5, 'ativa'),
  (6, 'O que você achou mais legal num trabalho escolar recente?', 6, 'ativa'),
  (7, 'Escolha uma habilidade que você quer desenvolver:', 7, 'ativa'),
  (8, 'Como você prefere aprender algo novo?', 8, 'ativa'),
  (9, 'Numa feira de profissões, qual estande você visitaria primeiro?', 9, 'ativa'),
  (10, 'Daqui a alguns anos, você se imagina...', 10, 'ativa')
ON DUPLICATE KEY UPDATE texto = VALUES(texto), ordem = VALUES(ordem), status = VALUES(status);

-- As 40 alternativas (4 por pergunta)
INSERT INTO alternativas (id, pergunta_id, texto, ordem) VALUES
  (1, 1, 'Matemática e raciocínio lógico', 1),
  (2, 1, 'Português, literatura e línguas', 2),
  (3, 1, 'Biologia e ciências da natureza', 3),
  (4, 1, 'Física e como as máquinas funcionam', 4),
  (5, 2, 'Mexer no computador, programar ou testar programas', 1),
  (6, 2, 'Escrever, desenhar, tocar ou criar conteúdo', 2),
  (7, 2, 'Montar, desmontar e consertar coisas', 3),
  (8, 2, 'Organizar uma venda ou um evento com amigos', 4),
  (9, 3, 'Organizar os prazos e dividir as tarefas', 1),
  (10, 3, 'Criar a solução técnica no computador', 2),
  (11, 3, 'Cuidar de quem está com dificuldade e ajudar todo mundo', 3),
  (12, 3, 'Apresentar a ideia para as pessoas', 4),
  (13, 4, 'Quebro em partes e testo uma solução de cada vez', 1),
  (14, 4, 'Converso com as pessoas e negocio uma saída', 2),
  (15, 4, 'Avalio os riscos e penso em como evitar o pior', 3),
  (16, 4, 'Abro o equipamento e procuro onde está o defeito', 4),
  (17, 5, 'Escritório de tecnologia, com telas e código', 1),
  (18, 5, 'Hospital ou posto de saúde, cuidando de pacientes', 2),
  (19, 5, 'Indústria, com máquinas, robôs e automação', 3),
  (20, 5, 'Empresa com equipes, reuniões e metas', 4),
  (21, 6, 'Montar um site, jogo ou aplicativo', 1),
  (22, 6, 'Produzir um texto, vídeo ou apresentação criativa', 2),
  (23, 6, 'A parte prática, de montar e ver funcionando', 3),
  (24, 6, 'Liderar o grupo e entregar tudo no prazo', 4),
  (25, 7, 'Programar e criar aplicativos e sistemas', 1),
  (26, 7, 'Cuidar da saúde das pessoas', 2),
  (27, 7, 'Projetar peças e trabalhar com máquinas', 3),
  (28, 7, 'Prevenir acidentes e proteger comunidades', 4),
  (29, 8, 'Tentando na prática até funcionar', 1),
  (30, 8, 'Lendo, escrevendo e debatendo ideias', 2),
  (31, 8, 'Observando quem já faz e repetindo com supervisão', 3),
  (32, 8, 'Entendendo as regras e o processo inteiro', 4),
  (33, 9, 'O de uma empresa de tecnologia e aplicativos', 1),
  (34, 9, 'O de um hospital ou da área da saúde', 2),
  (35, 9, 'O de uma indústria com robôs e demonstração ao vivo', 3),
  (36, 9, 'O da Defesa Civil ou do Corpo de Bombeiros', 4),
  (37, 10, 'Criando sistemas e seguindo para a faculdade de tecnologia', 1),
  (38, 10, 'Trabalhando com comunicação, artes ou línguas', 2),
  (39, 10, 'Gerenciando uma equipe ou meu próprio negócio', 3),
  (40, 10, 'Cuidando de pessoas ou protegendo a comunidade', 4)
ON DUPLICATE KEY UPDATE pergunta_id = VALUES(pergunta_id), texto = VALUES(texto), ordem = VALUES(ordem);

-- Pontuações de cada alternativa para os cursos (inclui as secundárias)
INSERT INTO alternativa_pontuacoes (alternativa_id, curso_id, peso) VALUES
  (1, 2, 2),
  (1, 3, 1),
  (1, 9, 1),
  (2, 1, 2),
  (2, 6, 1),
  (3, 8, 2),
  (3, 7, 1),
  (4, 5, 2),
  (4, 10, 1),
  (4, 4, 1),
  (5, 2, 2),
  (5, 3, 1),
  (6, 1, 2),
  (7, 10, 2),
  (7, 4, 1),
  (7, 5, 1),
  (8, 6, 2),
  (9, 6, 2),
  (9, 11, 1),
  (10, 2, 2),
  (10, 3, 1),
  (10, 9, 1),
  (11, 8, 2),
  (11, 7, 1),
  (12, 1, 2),
  (12, 6, 1),
  (13, 2, 2),
  (13, 3, 1),
  (13, 5, 1),
  (14, 6, 2),
  (14, 1, 1),
  (15, 7, 2),
  (15, 11, 2),
  (16, 4, 2),
  (16, 9, 1),
  (16, 10, 1),
  (17, 2, 2),
  (17, 3, 2),
  (18, 8, 2),
  (19, 5, 2),
  (19, 10, 1),
  (19, 11, 1),
  (20, 6, 2),
  (21, 2, 2),
  (21, 3, 1),
  (22, 1, 2),
  (23, 5, 2),
  (23, 4, 1),
  (23, 10, 1),
  (24, 6, 2),
  (24, 11, 1),
  (25, 3, 2),
  (25, 2, 2),
  (26, 8, 2),
  (27, 10, 2),
  (27, 5, 1),
  (28, 7, 2),
  (28, 11, 2),
  (29, 2, 1),
  (29, 9, 2),
  (29, 4, 1),
  (30, 1, 2),
  (31, 8, 2),
  (31, 10, 1),
  (32, 11, 2),
  (32, 6, 1),
  (32, 7, 1),
  (33, 3, 2),
  (33, 2, 1),
  (33, 9, 1),
  (34, 8, 2),
  (35, 5, 2),
  (35, 10, 1),
  (36, 7, 2),
  (36, 11, 1),
  (37, 3, 2),
  (37, 2, 1),
  (37, 5, 1),
  (38, 1, 2),
  (39, 6, 2),
  (40, 8, 2),
  (40, 7, 1)
ON DUPLICATE KEY UPDATE peso = VALUES(peso);

-- Depoimentos de exemplo (fictícios, como no site): 2 pendentes e os aprovados
INSERT INTO depoimentos
  (id, curso_id, autor, texto, status, motivo_recusa, enviado_em, moderado_em, exemplo_ficticio)
VALUES
  (1, 8, '[Aluno 1]', 'Os estágios supervisionados fazem toda a diferença. (exemplo fictício)', 'pendente', NULL, '2026-12-29 00:00:00', NULL, 1),
  (2, 6, '[Aluna 2]', 'Consegui estágio no 2º módulo. (exemplo fictício)', 'pendente', NULL, '2026-12-30 00:00:00', NULL, 1),
  (3, 2, '[Nome do ex-aluno], turma [ano]', 'Os projetos práticos me prepararam para o primeiro estágio. (exemplo fictício)', 'aprovado', NULL, '2026-12-20 00:00:00', '2026-12-20 00:00:00', 1),
  (4, 2, '[Nome da ex-aluna], turma [ano]', 'Entrei sem saber programar e saí com um portfólio. (exemplo fictício)', 'aprovado', NULL, '2026-12-20 00:00:00', '2026-12-20 00:00:00', 1),
  (5, 6, '[Aluna 2], Administração', 'Consegui estágio no 2º módulo. (exemplo fictício)', 'aprovado', NULL, '2026-12-20 00:00:00', '2026-12-20 00:00:00', 1)
ON DUPLICATE KEY UPDATE curso_id = VALUES(curso_id), autor = VALUES(autor),
  texto = VALUES(texto), status = VALUES(status),
  motivo_recusa = VALUES(motivo_recusa), enviado_em = VALUES(enviado_em),
  moderado_em = VALUES(moderado_em), exemplo_ficticio = VALUES(exemplo_ficticio);

-- Os 12 testes de exemplo do relatório (marcados como exemplo = 1)
INSERT INTO testes
  (id, curso_recomendado_id, curso_recomendado_nome, compatibilidade, exemplo, realizado_em)
VALUES
  (1, 2, 'Desenvolvimento de Sistemas (M-Tec-PI)', 88, 1, '2026-12-30 00:00:00'),
  (2, 6, 'Administração', 81, 1, '2026-12-30 00:00:00'),
  (3, 5, 'Mecatrônica (AMS)', 76, 1, '2026-12-29 00:00:00'),
  (4, 8, 'Enfermagem', 84, 1, '2026-12-29 00:00:00'),
  (5, 3, 'Desenvolvimento de Sistemas (AMS)', 92, 1, '2026-12-28 00:00:00'),
  (6, 9, 'Informática', 79, 1, '2026-12-28 00:00:00'),
  (7, 1, 'Ensino Médio · Linguagens', 83, 1, '2026-12-27 00:00:00'),
  (8, 7, 'Defesa Civil', 77, 1, '2026-12-22 00:00:00'),
  (9, 10, 'Mecânica', 74, 1, '2026-12-22 00:00:00'),
  (10, 11, 'Segurança do Trabalho', 80, 1, '2026-12-21 00:00:00'),
  (11, 4, 'Eletrônica (M-Tec-N)', 78, 1, '2026-12-20 00:00:00'),
  (12, 2, 'Desenvolvimento de Sistemas (M-Tec-PI)', 90, 1, '2026-12-19 00:00:00')
ON DUPLICATE KEY UPDATE curso_recomendado_id = VALUES(curso_recomendado_id),
  curso_recomendado_nome = VALUES(curso_recomendado_nome),
  compatibilidade = VALUES(compatibilidade), exemplo = VALUES(exemplo),
  realizado_em = VALUES(realizado_em);

-- Respostas dos testes de exemplo (snapshot dos textos, como no relatório)
INSERT INTO teste_respostas
  (id, teste_id, pergunta_id, alternativa_id, ordem, pergunta_texto, alternativa_texto)
VALUES
  (1, 1, 1, 1, 1, 'Qual matéria você mais curte na escola?', 'Matemática e raciocínio lógico'),
  (2, 1, 2, 5, 2, 'Num sábado livre, o que você prefere fazer?', 'Mexer no computador, programar ou testar programas'),
  (3, 1, 3, 10, 3, 'Quando você precisa resolver um problema em grupo, qual papel prefere assumir?', 'Criar a solução técnica no computador'),
  (4, 1, 4, 13, 4, 'Como você lida com um problema difícil?', 'Quebro em partes e testo uma solução de cada vez'),
  (5, 1, 5, 17, 5, 'Qual ambiente de trabalho combina mais com você?', 'Escritório de tecnologia, com telas e código'),
  (6, 1, 6, 21, 6, 'O que você achou mais legal num trabalho escolar recente?', 'Montar um site, jogo ou aplicativo'),
  (7, 1, 7, 25, 7, 'Escolha uma habilidade que você quer desenvolver:', 'Programar e criar aplicativos e sistemas'),
  (8, 1, 8, 29, 8, 'Como você prefere aprender algo novo?', 'Tentando na prática até funcionar'),
  (9, 1, 9, 33, 9, 'Numa feira de profissões, qual estande você visitaria primeiro?', 'O de uma empresa de tecnologia e aplicativos'),
  (10, 1, 10, 37, 10, 'Daqui a alguns anos, você se imagina...', 'Criando sistemas e seguindo para a faculdade de tecnologia'),
  (11, 2, 1, 2, 1, 'Qual matéria você mais curte na escola?', 'Português, literatura e línguas'),
  (12, 2, 2, 8, 2, 'Num sábado livre, o que você prefere fazer?', 'Organizar uma venda ou um evento com amigos'),
  (13, 2, 3, 9, 3, 'Quando você precisa resolver um problema em grupo, qual papel prefere assumir?', 'Organizar os prazos e dividir as tarefas'),
  (14, 2, 4, 14, 4, 'Como você lida com um problema difícil?', 'Converso com as pessoas e negocio uma saída'),
  (15, 2, 5, 20, 5, 'Qual ambiente de trabalho combina mais com você?', 'Empresa com equipes, reuniões e metas'),
  (16, 2, 6, 24, 6, 'O que você achou mais legal num trabalho escolar recente?', 'Liderar o grupo e entregar tudo no prazo'),
  (17, 2, 7, 25, 7, 'Escolha uma habilidade que você quer desenvolver:', 'Programar e criar aplicativos e sistemas'),
  (18, 2, 8, 32, 8, 'Como você prefere aprender algo novo?', 'Entendendo as regras e o processo inteiro'),
  (19, 2, 9, 33, 9, 'Numa feira de profissões, qual estande você visitaria primeiro?', 'O de uma empresa de tecnologia e aplicativos'),
  (20, 2, 10, 39, 10, 'Daqui a alguns anos, você se imagina...', 'Gerenciando uma equipe ou meu próprio negócio'),
  (21, 3, 1, 4, 1, 'Qual matéria você mais curte na escola?', 'Física e como as máquinas funcionam'),
  (22, 3, 2, 7, 2, 'Num sábado livre, o que você prefere fazer?', 'Montar, desmontar e consertar coisas'),
  (23, 3, 3, 9, 3, 'Quando você precisa resolver um problema em grupo, qual papel prefere assumir?', 'Organizar os prazos e dividir as tarefas'),
  (24, 3, 4, 13, 4, 'Como você lida com um problema difícil?', 'Quebro em partes e testo uma solução de cada vez'),
  (25, 3, 5, 19, 5, 'Qual ambiente de trabalho combina mais com você?', 'Indústria, com máquinas, robôs e automação'),
  (26, 3, 6, 23, 6, 'O que você achou mais legal num trabalho escolar recente?', 'A parte prática, de montar e ver funcionando'),
  (27, 3, 7, 27, 7, 'Escolha uma habilidade que você quer desenvolver:', 'Projetar peças e trabalhar com máquinas'),
  (28, 3, 8, 29, 8, 'Como você prefere aprender algo novo?', 'Tentando na prática até funcionar'),
  (29, 3, 9, 35, 9, 'Numa feira de profissões, qual estande você visitaria primeiro?', 'O de uma indústria com robôs e demonstração ao vivo'),
  (30, 3, 10, 37, 10, 'Daqui a alguns anos, você se imagina...', 'Criando sistemas e seguindo para a faculdade de tecnologia'),
  (31, 4, 1, 3, 1, 'Qual matéria você mais curte na escola?', 'Biologia e ciências da natureza'),
  (32, 4, 2, 5, 2, 'Num sábado livre, o que você prefere fazer?', 'Mexer no computador, programar ou testar programas'),
  (33, 4, 3, 11, 3, 'Quando você precisa resolver um problema em grupo, qual papel prefere assumir?', 'Cuidar de quem está com dificuldade e ajudar todo mundo'),
  (34, 4, 4, 13, 4, 'Como você lida com um problema difícil?', 'Quebro em partes e testo uma solução de cada vez'),
  (35, 4, 5, 18, 5, 'Qual ambiente de trabalho combina mais com você?', 'Hospital ou posto de saúde, cuidando de pacientes'),
  (36, 4, 6, 21, 6, 'O que você achou mais legal num trabalho escolar recente?', 'Montar um site, jogo ou aplicativo'),
  (37, 4, 7, 26, 7, 'Escolha uma habilidade que você quer desenvolver:', 'Cuidar da saúde das pessoas'),
  (38, 4, 8, 31, 8, 'Como você prefere aprender algo novo?', 'Observando quem já faz e repetindo com supervisão'),
  (39, 4, 9, 34, 9, 'Numa feira de profissões, qual estande você visitaria primeiro?', 'O de um hospital ou da área da saúde'),
  (40, 4, 10, 40, 10, 'Daqui a alguns anos, você se imagina...', 'Cuidando de pessoas ou protegendo a comunidade'),
  (41, 5, 1, 1, 1, 'Qual matéria você mais curte na escola?', 'Matemática e raciocínio lógico'),
  (42, 5, 2, 5, 2, 'Num sábado livre, o que você prefere fazer?', 'Mexer no computador, programar ou testar programas'),
  (43, 5, 3, 10, 3, 'Quando você precisa resolver um problema em grupo, qual papel prefere assumir?', 'Criar a solução técnica no computador'),
  (44, 5, 4, 13, 4, 'Como você lida com um problema difícil?', 'Quebro em partes e testo uma solução de cada vez'),
  (45, 5, 5, 17, 5, 'Qual ambiente de trabalho combina mais com você?', 'Escritório de tecnologia, com telas e código'),
  (46, 5, 6, 21, 6, 'O que você achou mais legal num trabalho escolar recente?', 'Montar um site, jogo ou aplicativo'),
  (47, 5, 7, 25, 7, 'Escolha uma habilidade que você quer desenvolver:', 'Programar e criar aplicativos e sistemas'),
  (48, 5, 8, 29, 8, 'Como você prefere aprender algo novo?', 'Tentando na prática até funcionar'),
  (49, 5, 9, 33, 9, 'Numa feira de profissões, qual estande você visitaria primeiro?', 'O de uma empresa de tecnologia e aplicativos'),
  (50, 5, 10, 37, 10, 'Daqui a alguns anos, você se imagina...', 'Criando sistemas e seguindo para a faculdade de tecnologia'),
  (51, 6, 1, 1, 1, 'Qual matéria você mais curte na escola?', 'Matemática e raciocínio lógico'),
  (52, 6, 2, 5, 2, 'Num sábado livre, o que você prefere fazer?', 'Mexer no computador, programar ou testar programas'),
  (53, 6, 3, 10, 3, 'Quando você precisa resolver um problema em grupo, qual papel prefere assumir?', 'Criar a solução técnica no computador'),
  (54, 6, 4, 16, 4, 'Como você lida com um problema difícil?', 'Abro o equipamento e procuro onde está o defeito'),
  (55, 6, 5, 17, 5, 'Qual ambiente de trabalho combina mais com você?', 'Escritório de tecnologia, com telas e código'),
  (56, 6, 6, 21, 6, 'O que você achou mais legal num trabalho escolar recente?', 'Montar um site, jogo ou aplicativo'),
  (57, 6, 7, 25, 7, 'Escolha uma habilidade que você quer desenvolver:', 'Programar e criar aplicativos e sistemas'),
  (58, 6, 8, 29, 8, 'Como você prefere aprender algo novo?', 'Tentando na prática até funcionar'),
  (59, 6, 9, 33, 9, 'Numa feira de profissões, qual estande você visitaria primeiro?', 'O de uma empresa de tecnologia e aplicativos'),
  (60, 6, 10, 37, 10, 'Daqui a alguns anos, você se imagina...', 'Criando sistemas e seguindo para a faculdade de tecnologia'),
  (61, 7, 1, 2, 1, 'Qual matéria você mais curte na escola?', 'Português, literatura e línguas'),
  (62, 7, 2, 6, 2, 'Num sábado livre, o que você prefere fazer?', 'Escrever, desenhar, tocar ou criar conteúdo'),
  (63, 7, 3, 12, 3, 'Quando você precisa resolver um problema em grupo, qual papel prefere assumir?', 'Apresentar a ideia para as pessoas'),
  (64, 7, 4, 14, 4, 'Como você lida com um problema difícil?', 'Converso com as pessoas e negocio uma saída'),
  (65, 7, 5, 17, 5, 'Qual ambiente de trabalho combina mais com você?', 'Escritório de tecnologia, com telas e código'),
  (66, 7, 6, 22, 6, 'O que você achou mais legal num trabalho escolar recente?', 'Produzir um texto, vídeo ou apresentação criativa'),
  (67, 7, 7, 25, 7, 'Escolha uma habilidade que você quer desenvolver:', 'Programar e criar aplicativos e sistemas'),
  (68, 7, 8, 30, 8, 'Como você prefere aprender algo novo?', 'Lendo, escrevendo e debatendo ideias'),
  (69, 7, 9, 33, 9, 'Numa feira de profissões, qual estande você visitaria primeiro?', 'O de uma empresa de tecnologia e aplicativos'),
  (70, 7, 10, 38, 10, 'Daqui a alguns anos, você se imagina...', 'Trabalhando com comunicação, artes ou línguas'),
  (71, 8, 1, 3, 1, 'Qual matéria você mais curte na escola?', 'Biologia e ciências da natureza'),
  (72, 8, 2, 5, 2, 'Num sábado livre, o que você prefere fazer?', 'Mexer no computador, programar ou testar programas'),
  (73, 8, 3, 11, 3, 'Quando você precisa resolver um problema em grupo, qual papel prefere assumir?', 'Cuidar de quem está com dificuldade e ajudar todo mundo'),
  (74, 8, 4, 15, 4, 'Como você lida com um problema difícil?', 'Avalio os riscos e penso em como evitar o pior'),
  (75, 8, 5, 17, 5, 'Qual ambiente de trabalho combina mais com você?', 'Escritório de tecnologia, com telas e código'),
  (76, 8, 6, 21, 6, 'O que você achou mais legal num trabalho escolar recente?', 'Montar um site, jogo ou aplicativo'),
  (77, 8, 7, 28, 7, 'Escolha uma habilidade que você quer desenvolver:', 'Prevenir acidentes e proteger comunidades'),
  (78, 8, 8, 32, 8, 'Como você prefere aprender algo novo?', 'Entendendo as regras e o processo inteiro'),
  (79, 8, 9, 36, 9, 'Numa feira de profissões, qual estande você visitaria primeiro?', 'O da Defesa Civil ou do Corpo de Bombeiros'),
  (80, 8, 10, 40, 10, 'Daqui a alguns anos, você se imagina...', 'Cuidando de pessoas ou protegendo a comunidade'),
  (81, 9, 1, 4, 1, 'Qual matéria você mais curte na escola?', 'Física e como as máquinas funcionam'),
  (82, 9, 2, 7, 2, 'Num sábado livre, o que você prefere fazer?', 'Montar, desmontar e consertar coisas'),
  (83, 9, 3, 9, 3, 'Quando você precisa resolver um problema em grupo, qual papel prefere assumir?', 'Organizar os prazos e dividir as tarefas'),
  (84, 9, 4, 16, 4, 'Como você lida com um problema difícil?', 'Abro o equipamento e procuro onde está o defeito'),
  (85, 9, 5, 19, 5, 'Qual ambiente de trabalho combina mais com você?', 'Indústria, com máquinas, robôs e automação'),
  (86, 9, 6, 23, 6, 'O que você achou mais legal num trabalho escolar recente?', 'A parte prática, de montar e ver funcionando'),
  (87, 9, 7, 27, 7, 'Escolha uma habilidade que você quer desenvolver:', 'Projetar peças e trabalhar com máquinas'),
  (88, 9, 8, 31, 8, 'Como você prefere aprender algo novo?', 'Observando quem já faz e repetindo com supervisão'),
  (89, 9, 9, 35, 9, 'Numa feira de profissões, qual estande você visitaria primeiro?', 'O de uma indústria com robôs e demonstração ao vivo'),
  (90, 9, 10, 37, 10, 'Daqui a alguns anos, você se imagina...', 'Criando sistemas e seguindo para a faculdade de tecnologia'),
  (91, 10, 1, 1, 1, 'Qual matéria você mais curte na escola?', 'Matemática e raciocínio lógico'),
  (92, 10, 2, 5, 2, 'Num sábado livre, o que você prefere fazer?', 'Mexer no computador, programar ou testar programas'),
  (93, 10, 3, 9, 3, 'Quando você precisa resolver um problema em grupo, qual papel prefere assumir?', 'Organizar os prazos e dividir as tarefas'),
  (94, 10, 4, 15, 4, 'Como você lida com um problema difícil?', 'Avalio os riscos e penso em como evitar o pior'),
  (95, 10, 5, 19, 5, 'Qual ambiente de trabalho combina mais com você?', 'Indústria, com máquinas, robôs e automação'),
  (96, 10, 6, 24, 6, 'O que você achou mais legal num trabalho escolar recente?', 'Liderar o grupo e entregar tudo no prazo'),
  (97, 10, 7, 28, 7, 'Escolha uma habilidade que você quer desenvolver:', 'Prevenir acidentes e proteger comunidades'),
  (98, 10, 8, 32, 8, 'Como você prefere aprender algo novo?', 'Entendendo as regras e o processo inteiro'),
  (99, 10, 9, 36, 9, 'Numa feira de profissões, qual estande você visitaria primeiro?', 'O da Defesa Civil ou do Corpo de Bombeiros'),
  (100, 10, 10, 37, 10, 'Daqui a alguns anos, você se imagina...', 'Criando sistemas e seguindo para a faculdade de tecnologia'),
  (101, 11, 1, 4, 1, 'Qual matéria você mais curte na escola?', 'Física e como as máquinas funcionam'),
  (102, 11, 2, 7, 2, 'Num sábado livre, o que você prefere fazer?', 'Montar, desmontar e consertar coisas'),
  (103, 11, 3, 9, 3, 'Quando você precisa resolver um problema em grupo, qual papel prefere assumir?', 'Organizar os prazos e dividir as tarefas'),
  (104, 11, 4, 16, 4, 'Como você lida com um problema difícil?', 'Abro o equipamento e procuro onde está o defeito'),
  (105, 11, 5, 17, 5, 'Qual ambiente de trabalho combina mais com você?', 'Escritório de tecnologia, com telas e código'),
  (106, 11, 6, 23, 6, 'O que você achou mais legal num trabalho escolar recente?', 'A parte prática, de montar e ver funcionando'),
  (107, 11, 7, 25, 7, 'Escolha uma habilidade que você quer desenvolver:', 'Programar e criar aplicativos e sistemas'),
  (108, 11, 8, 29, 8, 'Como você prefere aprender algo novo?', 'Tentando na prática até funcionar'),
  (109, 11, 9, 33, 9, 'Numa feira de profissões, qual estande você visitaria primeiro?', 'O de uma empresa de tecnologia e aplicativos'),
  (110, 11, 10, 37, 10, 'Daqui a alguns anos, você se imagina...', 'Criando sistemas e seguindo para a faculdade de tecnologia'),
  (111, 12, 1, 1, 1, 'Qual matéria você mais curte na escola?', 'Matemática e raciocínio lógico'),
  (112, 12, 2, 5, 2, 'Num sábado livre, o que você prefere fazer?', 'Mexer no computador, programar ou testar programas'),
  (113, 12, 3, 10, 3, 'Quando você precisa resolver um problema em grupo, qual papel prefere assumir?', 'Criar a solução técnica no computador'),
  (114, 12, 4, 13, 4, 'Como você lida com um problema difícil?', 'Quebro em partes e testo uma solução de cada vez'),
  (115, 12, 5, 17, 5, 'Qual ambiente de trabalho combina mais com você?', 'Escritório de tecnologia, com telas e código'),
  (116, 12, 6, 21, 6, 'O que você achou mais legal num trabalho escolar recente?', 'Montar um site, jogo ou aplicativo'),
  (117, 12, 7, 25, 7, 'Escolha uma habilidade que você quer desenvolver:', 'Programar e criar aplicativos e sistemas'),
  (118, 12, 8, 29, 8, 'Como você prefere aprender algo novo?', 'Tentando na prática até funcionar'),
  (119, 12, 9, 33, 9, 'Numa feira de profissões, qual estande você visitaria primeiro?', 'O de uma empresa de tecnologia e aplicativos'),
  (120, 12, 10, 37, 10, 'Daqui a alguns anos, você se imagina...', 'Criando sistemas e seguindo para a faculdade de tecnologia')
ON DUPLICATE KEY UPDATE teste_id = VALUES(teste_id),
  pergunta_id = VALUES(pergunta_id), alternativa_id = VALUES(alternativa_id),
  ordem = VALUES(ordem), pergunta_texto = VALUES(pergunta_texto),
  alternativa_texto = VALUES(alternativa_texto);

-- ============================================================
-- PRIMEIRO ADMINISTRADOR (faça depois, com o backend pronto)
-- ------------------------------------------------------------
-- Não crie admin com senha em texto puro. O backend gera o
-- hash (ex.: bcrypt no Node) e insere só o hash, assim:
--
-- INSERT INTO administradores (nome, email, senha_hash)
-- VALUES ('Pedro', 'seu-email@exemplo.com', '<hash-gerado-pelo-backend>');
--
-- Para conferir se deu tudo certo, rode:
-- SELECT COUNT(*) AS cursos FROM cursos;                 -- 14
-- SELECT COUNT(*) AS perguntas FROM perguntas;           -- 10
-- SELECT COUNT(*) AS alternativas FROM alternativas;     -- 40
-- SELECT COUNT(*) AS pontuacoes FROM alternativa_pontuacoes; -- 82
-- SELECT COUNT(*) AS depoimentos FROM depoimentos;       -- 5
-- SELECT COUNT(*) AS testes FROM testes;                 -- 12
-- SELECT COUNT(*) AS respostas FROM teste_respostas;     -- 120
-- ============================================================
