const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
        Header, Footer, AlignmentType, HeadingLevel, BorderStyle, WidthType, 
        ShadingType, PageNumber, LevelFormat, VerticalAlign, ImageRun,
        PageBreak } = require('docx');
const fs = require('fs');

// Estilos de borde
const border = { style: BorderStyle.SINGLE, size: 1, color: "666666" };
const borders = { top: border, bottom: border, left: border, right: border };

// Función auxiliar para celdas
function cell(text, opts = {}) {
  const { bold = false, fill = null, width = 2340, align = AlignmentType.LEFT, fontSize = 18 } = opts;
  return new TableCell({
    borders,
    width: { size: width, type: WidthType.DXA },
    shading: fill ? { type: ShadingType.CLEAR, fill } : undefined,
    verticalAlign: VerticalAlign.CENTER,
    children: [new Paragraph({
      alignment: align,
      spacing: { before: 60, after: 60 },
      children: [new TextRun({ 
        text, 
        bold, 
        size: fontSize, 
        font: "Arial",
        color: fill === "1F4E79" ? "FFFFFF" : "000000"
      })]
    })]
  });
}

const diagramaBuffer = fs.readFileSync('/home/workdir/artifacts/diagrama_er_ugam.png');

const doc = new Document({
  styles: {
    default: { 
      document: { 
        run: { font: "Arial", size: 22 }
      } 
    },
    paragraphStyles: [
      {
        id: "Heading1",
        name: "Heading 1",
        basedOn: "Normal",
        next: "Normal",
        quickStyle: true,
        hierarchy: 1,
        paragraph: {
          spacing: { before: 360, after: 200 },
          outlineLevel: 0
        },
        run: { font: "Arial", size: 32, bold: true, color: "1F4E79" }
      },
      {
        id: "Heading2",
        name: "Heading 2",
        basedOn: "Normal",
        next: "Normal",
        quickStyle: true,
        hierarchy: 2,
        paragraph: {
          spacing: { before: 280, after: 160 },
          outlineLevel: 1
        },
        run: { font: "Arial", size: 26, bold: true, color: "2E75B6" }
      },
      {
        id: "Heading3",
        name: "Heading 3",
        basedOn: "Normal",
        next: "Normal",
        quickStyle: true,
        hierarchy: 3,
        paragraph: {
          spacing: { before: 200, after: 120 },
          outlineLevel: 2
        },
        run: { font: "Arial", size: 24, bold: true, color: "5B9BD5" }
      }
    ]
  },
  numbering: {
    config: [
      {
        reference: "num-decisiones",
        levels: [{
          level: 0,
          format: LevelFormat.DECIMAL,
          text: "%1.",
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 420, hanging: 280 } } }
        }]
      },
      {
        reference: "bullets",
        levels: [{
          level: 0,
          format: LevelFormat.BULLET,
          text: "•",
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 420, hanging: 280 } } }
        }]
      },
      {
        reference: "bullets2",
        levels: [{
          level: 0,
          format: LevelFormat.BULLET,
          text: "•",
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 420, hanging: 280 } } }
        }]
      },
      {
        reference: "bullets3",
        levels: [{
          level: 0,
          format: LevelFormat.BULLET,
          text: "•",
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 420, hanging: 280 } } }
        }]
      },
      {
        reference: "bullets4",
        levels: [{
          level: 0,
          format: LevelFormat.BULLET,
          text: "•",
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 420, hanging: 280 } } }
        }]
      }
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1008, right: 1008, bottom: 1008, left: 1008 }
      }
    },
    headers: {
      default: new Header({
        children: [
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [
              new TextRun({ 
                text: "UGAM – Diseño de Base de Datos Relacional", 
                italics: true, 
                size: 18, 
                color: "666666",
                font: "Arial"
              })
            ]
          })
        ]
      })
    },
    footers: {
      default: new Footer({
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: "Página ", size: 18, font: "Arial", color: "666666" }),
              new TextRun({ children: [PageNumber.CURRENT], size: 18, font: "Arial", color: "666666" }),
              new TextRun({ text: " de ", size: 18, font: "Arial", color: "666666" }),
              new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 18, font: "Arial", color: "666666" })
            ]
          })
        ]
      })
    },
    children: [
      // ========== PORTADA ==========
      new Paragraph({ spacing: { before: 600 }, children: [] }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
        children: [new TextRun({ 
          text: "UNIDAD DE GESTIÓN AMBIENTAL MUNICIPAL", 
          bold: true, 
          size: 28, 
          color: "1F4E79",
          font: "Arial"
        })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 400 },
        children: [new TextRun({ 
          text: "(UGAM)", 
          bold: true, 
          size: 26, 
          color: "1F4E79",
          font: "Arial"
        })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        border: {
          bottom: { style: BorderStyle.SINGLE, size: 12, color: "1F4E79", space: 8 }
        },
        spacing: { after: 400 },
        children: [new TextRun({ 
          text: "DISEÑO LÓGICO DE BASE DE DATOS RELACIONAL", 
          bold: true, 
          size: 36, 
          color: "1F4E79",
          font: "Arial"
        })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 80 },
        children: [new TextRun({ 
          text: "Modelo Entidad-Relación y Arquitectura de Datos", 
          size: 26, 
          color: "2E75B6",
          font: "Arial"
        })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 600 },
        children: [new TextRun({ 
          text: "Herramienta Ofimática de Seguimiento de Visitas e Inspecciones", 
          size: 22, 
          color: "666666",
          font: "Arial"
        })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 200 },
        children: [new TextRun({ text: "Documento de diseño para revisión del interesado", size: 20, italics: true, color: "666666", font: "Arial" })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
        children: [new TextRun({ text: "Fase II – Diseño lógico y estructuración", size: 20, color: "666666", font: "Arial" })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: "Noviembre 2026", size: 20, color: "666666", font: "Arial" })]
      }),

      new Paragraph({ children: [new PageBreak()] }),

      // ========== 1. OBJETIVO ==========
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: "1. Objetivo del documento", bold: true })]
      }),
      new Paragraph({
        spacing: { after: 200 },
        children: [new TextRun({ 
          text: "El presente documento describe el Modelo Entidad-Relación (MER) propuesto para la base de datos relacional de la herramienta ofimática de la UGAM. Su propósito es facilitar la revisión y validación por parte del interesado antes de proceder al diseño físico en PostgreSQL y al desarrollo de las interfaces.", 
          size: 22 
        })]
      }),
      new Paragraph({
        spacing: { after: 200 },
        children: [new TextRun({ 
          text: "El diseño se basa en los requerimientos identificados en la Fase I (diagnóstico documental) y en las decisiones de modelado tomadas a partir del análisis de los formatos: Récords de visita, Actas, Enfoque Diferencial, Informes Mensuales, Informes Parciales e Informes de Puntos Críticos.", 
          size: 22 
        })]
      }),

      // ========== 2. ACTORES ==========
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: "2. Actores del sistema", bold: true })]
      }),
      new Paragraph({
        spacing: { after: 160 },
        children: [new TextRun({ 
          text: "Los actores son las personas o entidades que intervienen en el proceso y generan o consumen información:", 
          size: 22 
        })]
      }),

      new Table({
        width: { size: 10224, type: WidthType.DXA },
        columnWidths: [2400, 4200, 3624],
        rows: [
          new TableRow({
            children: [
              cell("Actor", { bold: true, fill: "1F4E79", width: 2400, align: AlignmentType.CENTER }),
              cell("Descripción", { bold: true, fill: "1F4E79", width: 4200, align: AlignmentType.CENTER }),
              cell("Rol principal en el sistema", { bold: true, fill: "1F4E79", width: 3624, align: AlignmentType.CENTER })
            ]
          }),
          new TableRow({
            children: [
              cell("Ingeniero / Contratista", { bold: true, width: 2400, fill: "D6E3F0" }),
              cell("Profesional contratado para realizar visitas e inspecciones de campo.", { width: 4200 }),
              cell("Registra visitas (récords), genera actas, enfoque diferencial e informes. Tiene un contrato de 10 meses.", { width: 3624 })
            ]
          }),
          new TableRow({
            children: [
              cell("Supervisor de contrato", { bold: true, width: 2400, fill: "D6E3F0" }),
              cell("Persona designada para revisar y certificar el cumplimiento contractual.", { width: 4200 }),
              cell("Revisa y firma los informes mensuales del contratista.", { width: 3624 })
            ]
          }),
          new TableRow({
            children: [
              cell("Beneficiario / Persona atendida", { bold: true, width: 2400, fill: "D6E3F0" }),
              cell("Persona, establecimiento o representante de comunidad que recibe la visita.", { width: 4200 }),
              cell("Aparece en récords, actas y enfoque diferencial. Firma los documentos.", { width: 3624 })
            ]
          }),
          new TableRow({
            children: [
              cell("Predio / Establecimiento", { bold: true, width: 2400, fill: "D6E3F0" }),
              cell("Lugar físico donde se realiza la actividad (lavadero, montallantas, restaurante, etc.).", { width: 4200 }),
              cell("Se asocia a coordenadas geográficas y a las visitas realizadas.", { width: 3624 })
            ]
          }),
          new TableRow({
            children: [
              cell("UGAM", { bold: true, width: 2400, fill: "D6E3F0" }),
              cell("Unidad de Gestión Ambiental Municipal (entidad administradora).", { width: 4200 }),
              cell("Dueña de la información. Consulta el dashboard y supervisa todos los contratos.", { width: 3624 })
            ]
          }),
          new TableRow({
            children: [
              cell("Otras entidades / Comunidades", { bold: true, width: 2400, fill: "D6E3F0" }),
              cell("Organizaciones o grupos que participan en las actividades de campo.", { width: 4200 }),
              cell("Se registran como participantes en las actas de visita.", { width: 3624 })
            ]
          })
        ]
      }),

      // ========== 3. MODELO ER ==========
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: "3. Modelo Entidad-Relación propuesto", bold: true })]
      }),
      new Paragraph({
        spacing: { after: 160 },
        children: [new TextRun({ 
          text: "A continuación se presentan las entidades principales y sus relaciones. El modelo prioriza la normalización para evitar duplicación de información y facilitar las consultas del dashboard.", 
          size: 22 
        })]
      }),

      // ===== DIAGRAMA VISUAL =====
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "3.1 Diagrama visual del Modelo Entidad-Relación", bold: true })]
      }),
      new Paragraph({
        spacing: { after: 120 },
        children: [new TextRun({ 
          text: "El siguiente diagrama muestra las entidades principales, sus atributos clave y las relaciones con sus respectivas cardinalidades:", 
          size: 22 
        })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 100, after: 100 },
        children: [
          new ImageRun({
            type: "png",
            data: diagramaBuffer,
            transformation: { width: 620, height: 487 },
            altText: { title: "Diagrama ER", description: "Modelo Entidad-Relación UGAM", name: "diagrama_er" }
          })
        ]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
        children: [new TextRun({ 
          text: "Figura 1. Diagrama Entidad-Relación conceptual de la herramienta UGAM", 
          size: 18, 
          italics: true, 
          color: "666666" 
        })]
      }),
      new Paragraph({
        spacing: { after: 160 },
        children: [new TextRun({ 
          text: "Nota: Las relaciones de muchos a muchos (N:M) se implementarán en PostgreSQL mediante tablas intermedias (por ejemplo, visita_punto_critico y acta_persona).", 
          size: 20, 
          italics: true 
        })]
      }),

      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "3.2 Entidades principales", bold: true })]
      }),

      // Entidad 1
      new Paragraph({
        heading: HeadingLevel.HEADING_3,
        children: [new TextRun({ text: "Ingeniero / Contratista", bold: true })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun({ text: "Datos de identificación y contacto del profesional.", size: 22 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun({ text: "Un ingeniero puede tener uno o varios contratos a lo largo del tiempo.", size: 22 })]
      }),

      // Entidad 2
      new Paragraph({
        heading: HeadingLevel.HEADING_3,
        children: [new TextRun({ text: "Contrato", bold: true })]
      }),
      new Paragraph({
        numbering: { reference: "bullets2", level: 0 },
        children: [new TextRun({ text: "Vincula a un Ingeniero con un Supervisor y un período de ejecución (normalmente 10 meses).", size: 22 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets2", level: 0 },
        children: [new TextRun({ text: "Permite filtrar toda la información del dashboard por contrato.", size: 22 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets2", level: 0 },
        children: [new TextRun({ text: "Contiene las obligaciones contractuales del ingeniero.", size: 22 })]
      }),

      // Entidad 3
      new Paragraph({
        heading: HeadingLevel.HEADING_3,
        children: [new TextRun({ text: "Visita / Récord (entidad central)", bold: true })]
      }),
      new Paragraph({
        spacing: { after: 80 },
        children: [new TextRun({ text: "Es el núcleo del sistema. Contiene:", size: 22 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets3", level: 0 },
        children: [new TextRun({ text: "Coordenadas geográficas (latitud y longitud)", size: 22 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets3", level: 0 },
        children: [new TextRun({ text: "Fecha, lugar y objeto de la actividad", size: 22 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets3", level: 0 },
        children: [new TextRun({ text: "Descripción de las actividades desarrolladas", size: 22 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets3", level: 0 },
        children: [new TextRun({ text: "Recomendaciones y/o compromisos", size: 22 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets3", level: 0 },
        children: [new TextRun({ text: "Referencia al Predio/Establecimiento visitado", size: 22 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets3", level: 0 },
        children: [new TextRun({ text: "Referencia al Contrato del ingeniero que la realizó", size: 22 })]
      }),

      // Entidad 4
      new Paragraph({
        heading: HeadingLevel.HEADING_3,
        children: [new TextRun({ text: "Predio / Establecimiento", bold: true })]
      }),
      new Paragraph({
        numbering: { reference: "bullets4", level: 0 },
        children: [new TextRun({ text: "Nombre del predio, empresa o establecimiento.", size: 22 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets4", level: 0 },
        children: [new TextRun({ text: "Tipo controlado: Lavadero, Montallantas, Restaurante u Otro (requerimiento explícito del dashboard).", size: 22 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets4", level: 0 },
        children: [new TextRun({ text: "Ubicación geográfica normalizada (Departamento → Municipio → Vereda/Zona).", size: 22 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets4", level: 0 },
        children: [new TextRun({ text: "Puede recibir múltiples visitas a lo largo del tiempo (historial).", size: 22 })]
      }),

      // Entidad 5
      new Paragraph({
        heading: HeadingLevel.HEADING_3,
        children: [new TextRun({ text: "Acta de Visita", bold: true })]
      }),
      new Paragraph({
        spacing: { after: 80 },
        children: [new TextRun({ text: "Documento asociado a una Visita. Registra a las personas participantes (nombre, identificación, contacto, entidad/comunidad y firma). Una acta puede tener varios firmantes.", size: 22 })]
      }),

      // Entidad 6
      new Paragraph({
        heading: HeadingLevel.HEADING_3,
        children: [new TextRun({ text: "Enfoque Diferencial", bold: true })]
      }),
      new Paragraph({
        spacing: { after: 80 },
        children: [new TextRun({ text: "Registro opcional asociado a una Visita. Contiene variables demográficas y de protección especial: sexo, identidad de género, orientación sexual, grupo Sisbén, tipo de aseguramiento, EPS, etnia (pueblo indígena, comunidad indígena, identidad cultural) y condiciones especiales de protección (gestante, hecho victimizante, discapacidad, estatus migratorio, etc.).", size: 22 })]
      }),

      // Entidad 7
      new Paragraph({
        heading: HeadingLevel.HEADING_3,
        children: [new TextRun({ text: "Informe Mensual", bold: true })]
      }),
      new Paragraph({
        spacing: { after: 80 },
        children: [new TextRun({ text: "Documento obligatorio por mes de contrato. Relaciona el Contrato con los Récords del período, incluye declaraciones del contratista y certificación del Supervisor.", size: 22 })]
      }),

      // Entidad 8
      new Paragraph({
        heading: HeadingLevel.HEADING_3,
        children: [new TextRun({ text: "Informe Parcial", bold: true })]
      }),
      new Paragraph({
        spacing: { after: 80 },
        children: [new TextRun({ text: "Complemento del informe mensual. Incorpora registros fotográficos de las actividades, récords y actas.", size: 22 })]
      }),

      // Entidad 9
      new Paragraph({
        heading: HeadingLevel.HEADING_3,
        children: [new TextRun({ text: "Punto Crítico", bold: true })]
      }),
      new Paragraph({
        spacing: { after: 80 },
        children: [new TextRun({ text: "Entidad independiente que representa un punto identificado o atendido por la UGAM. Puede tener una o varias visitas de seguimiento asociadas.", size: 22 })]
      }),

      // Entidad 10
      new Paragraph({
        heading: HeadingLevel.HEADING_3,
        children: [new TextRun({ text: "Evidencia (Imágenes)", bold: true })]
      }),
      new Paragraph({
        spacing: { after: 80 },
        children: [new TextRun({ text: "Archivos fotográficos que pueden asociarse a Visitas, Actas o Informes Parciales.", size: 22 })]
      }),

      // ========== 3.3 Relaciones ==========
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "3.3 Relaciones principales (detalle)", bold: true })]
      }),
      new Paragraph({
        spacing: { after: 120 },
        children: [new TextRun({ text: "Tabla de cardinalidades entre entidades:", size: 22 })]
      }),

      new Table({
        width: { size: 10224, type: WidthType.DXA },
        columnWidths: [2800, 1600, 2800, 3024],
        rows: [
          new TableRow({
            children: [
              cell("Entidad A", { bold: true, fill: "1F4E79", width: 2800, align: AlignmentType.CENTER }),
              cell("Cardinalidad", { bold: true, fill: "1F4E79", width: 1600, align: AlignmentType.CENTER }),
              cell("Entidad B", { bold: true, fill: "1F4E79", width: 2800, align: AlignmentType.CENTER }),
              cell("Observación", { bold: true, fill: "1F4E79", width: 3024, align: AlignmentType.CENTER })
            ]
          }),
          new TableRow({
            children: [
              cell("Ingeniero", { width: 2800 }),
              cell("1 : N", { width: 1600, align: AlignmentType.CENTER }),
              cell("Contrato", { width: 2800 }),
              cell("Un ingeniero puede tener varios contratos", { width: 3024 })
            ]
          }),
          new TableRow({
            children: [
              cell("Contrato", { width: 2800 }),
              cell("1 : N", { width: 1600, align: AlignmentType.CENTER }),
              cell("Visita / Récord", { width: 2800 }),
              cell("Todas las visitas de un contrato", { width: 3024 })
            ]
          }),
          new TableRow({
            children: [
              cell("Contrato", { width: 2800 }),
              cell("1 : N", { width: 1600, align: AlignmentType.CENTER }),
              cell("Informe Mensual", { width: 2800 }),
              cell("Un informe por mes de contrato", { width: 3024 })
            ]
          }),
          new TableRow({
            children: [
              cell("Visita", { width: 2800 }),
              cell("N : 1", { width: 1600, align: AlignmentType.CENTER }),
              cell("Predio / Establecimiento", { width: 2800 }),
              cell("Varias visitas a un mismo predio", { width: 3024 })
            ]
          }),
          new TableRow({
            children: [
              cell("Visita", { width: 2800 }),
              cell("1 : N", { width: 1600, align: AlignmentType.CENTER }),
              cell("Acta de Visita", { width: 2800 }),
              cell("Una visita puede generar varias actas", { width: 3024 })
            ]
          }),
          new TableRow({
            children: [
              cell("Acta", { width: 2800 }),
              cell("N : M", { width: 1600, align: AlignmentType.CENTER }),
              cell("Persona participante", { width: 2800 }),
              cell("Varios firmantes por acta", { width: 3024 })
            ]
          }),
          new TableRow({
            children: [
              cell("Visita", { width: 2800 }),
              cell("1 : 0..1", { width: 1600, align: AlignmentType.CENTER }),
              cell("Enfoque Diferencial", { width: 2800 }),
              cell("Opcional por visita", { width: 3024 })
            ]
          }),
          new TableRow({
            children: [
              cell("Visita", { width: 2800 }),
              cell("N : M", { width: 1600, align: AlignmentType.CENTER }),
              cell("Punto Crítico", { width: 2800 }),
              cell("Seguimiento a puntos críticos", { width: 3024 })
            ]
          }),
          new TableRow({
            children: [
              cell("Visita / Acta / Informe", { width: 2800 }),
              cell("1 : N", { width: 1600, align: AlignmentType.CENTER }),
              cell("Evidencia", { width: 2800 }),
              cell("Múltiples fotografías", { width: 3024 })
            ]
          })
        ]
      }),

      // ========== 4. DECISIONES ==========
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: "4. Decisiones de diseño tomadas", bold: true })]
      }),
      new Paragraph({
        spacing: { after: 160 },
        children: [new TextRun({ 
          text: "Las siguientes decisiones se tomaron a partir del análisis del documento de requerimientos y de las respuestas a las preguntas de clarificación:", 
          size: 22 
        })]
      }),

      new Table({
        width: { size: 10224, type: WidthType.DXA },
        columnWidths: [3600, 6624],
        rows: [
          new TableRow({
            children: [
              cell("Aspecto", { bold: true, fill: "1F4E79", width: 3600, align: AlignmentType.CENTER }),
              cell("Decisión de diseño", { bold: true, fill: "1F4E79", width: 6624, align: AlignmentType.CENTER })
            ]
          }),
          new TableRow({
            children: [
              cell("Historial de beneficiarios", { bold: true, width: 3600, fill: "E7E6E6" }),
              cell("Un mismo beneficiario o predio puede tener múltiples visitas a lo largo del tiempo. Se mantiene historial.", { width: 6624 })
            ]
          }),
          new TableRow({
            children: [
              cell("Tipos de establecimiento", { bold: true, width: 3600, fill: "E7E6E6" }),
              cell("Se clasifican de forma controlada: Lavadero, Montallantas, Restaurante y Otro. Requerido para las estadísticas del dashboard.", { width: 6624 })
            ]
          }),
          new TableRow({
            children: [
              cell("Enfoque Diferencial", { bold: true, width: 3600, fill: "E7E6E6" }),
              cell("Es opcional. No todas las visitas requieren el diligenciamiento de este formato.", { width: 6624 })
            ]
          }),
          new TableRow({
            children: [
              cell("Firmantes de Actas", { bold: true, width: 3600, fill: "E7E6E6" }),
              cell("Una acta puede tener varios firmantes (relación muchos a muchos).", { width: 6624 })
            ]
          }),
          new TableRow({
            children: [
              cell("Puntos Críticos", { bold: true, width: 3600, fill: "E7E6E6" }),
              cell("Se modelan como entidad independiente, no solo como un tipo de visita. Permiten seguimiento.", { width: 6624 })
            ]
          }),
          new TableRow({
            children: [
              cell("Visibilidad de datos", { bold: true, width: 3600, fill: "E7E6E6" }),
              cell("Cada ingeniero ve principalmente sus propios datos. Supervisor y UGAM ven todos los contratos. El dashboard permite filtrar por contrato.", { width: 6624 })
            ]
          }),
          new TableRow({
            children: [
              cell("Evidencias fotográficas", { bold: true, width: 3600, fill: "E7E6E6" }),
              cell("Se pueden asociar a Visitas, Actas e Informes Parciales.", { width: 6624 })
            ]
          }),
          new TableRow({
            children: [
              cell("Duración del contrato", { bold: true, width: 3600, fill: "E7E6E6" }),
              cell("Se asume de 10 meses según el documento de requerimientos (aunque el modelo permite flexibilidad).", { width: 6624 })
            ]
          })
        ]
      }),

      // ========== 5. SOPORTE DASHBOARD ==========
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: "5. Soporte a los requerimientos del Dashboard", bold: true })]
      }),
      new Paragraph({
        spacing: { after: 120 },
        children: [new TextRun({ 
          text: "El modelo de datos está diseñado para responder de forma eficiente a las estadísticas y funcionalidades solicitadas:", 
          size: 22 
        })]
      }),

      new Table({
        width: { size: 10224, type: WidthType.DXA },
        columnWidths: [4800, 5424],
        rows: [
          new TableRow({
            children: [
              cell("Requerimiento del Dashboard", { bold: true, fill: "1F4E79", width: 4800, align: AlignmentType.CENTER }),
              cell("Cómo lo soporta el modelo", { bold: true, fill: "1F4E79", width: 5424, align: AlignmentType.CENTER })
            ]
          }),
          new TableRow({
            children: [
              cell("Cantidad de inspecciones por mes y total del contrato", { width: 4800 }),
              cell("Conteo de Visitas agrupadas por Contrato y por mes de la fecha de visita.", { width: 5424 })
            ]
          }),
          new TableRow({
            children: [
              cell("Separar lavaderos, montallantas y restaurantes", { width: 4800 }),
              cell("Atributo 'tipo_establecimiento' controlado en la entidad Predio.", { width: 5424 })
            ]
          }),
          new TableRow({
            children: [
              cell("Mapa con puntos de coordenadas", { width: 4800 }),
              cell("Latitud y longitud almacenadas en cada Visita (y/o Predio).", { width: 5424 })
            ]
          }),
          new TableRow({
            children: [
              cell("Filtrar y revisar por contrato de cada ingeniero", { width: 4800 }),
              cell("Toda la información está relacionada al Contrato. Se puede abrir la 'ventana' de bases de datos de un ingeniero filtrando por su contrato.", { width: 5424 })
            ]
          }),
          new TableRow({
            children: [
              cell("Cargar evidencias (imágenes)", { width: 4800 }),
              cell("Entidad Evidencia con relación a Visita, Acta e Informe.", { width: 5424 })
            ]
          }),
          new TableRow({
            children: [
              cell("Página principal con estadísticas", { width: 4800 }),
              cell("Consultas agregadas sobre Visitas, Contratos y tipos de establecimiento.", { width: 5424 })
            ]
          })
        ]
      }),

      // ========== 6. PRÓXIMOS PASOS ==========
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: "6. Próximos pasos", bold: true })]
      }),
      new Paragraph({
        spacing: { after: 120 },
        children: [new TextRun({ 
          text: "Una vez validado este modelo conceptual por el interesado, se procederá a:", 
          size: 22 
        })]
      }),
      new Paragraph({
        numbering: { reference: "num-decisiones", level: 0 },
        children: [new TextRun({ text: "Elaborar el modelo físico detallado (tablas, atributos, tipos de datos, claves primarias y foráneas).", size: 22 })]
      }),
      new Paragraph({
        numbering: { reference: "num-decisiones", level: 0 },
        children: [new TextRun({ text: "Generar el script de creación de la base de datos en PostgreSQL.", size: 22 })]
      }),
      new Paragraph({
        numbering: { reference: "num-decisiones", level: 0 },
        children: [new TextRun({ text: "Definir las reglas de validación y listas desplegables (catálogos).", size: 22 })]
      }),
      new Paragraph({
        numbering: { reference: "num-decisiones", level: 0 },
        children: [new TextRun({ text: "Diseñar las interfaces de captura (formularios) y el panel de control (dashboard).", size: 22 })]
      }),

      // ========== 7. NOTA FINAL ==========
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: "7. Nota para el interesado", bold: true })]
      }),
      new Paragraph({
        spacing: { after: 160 },
        children: [new TextRun({ 
          text: "Este documento presenta el diseño lógico de alto nivel. Se solicita al interesado revisar especialmente:", 
          size: 22 
        })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun({ text: "Si las entidades identificadas cubren todos los formatos y necesidades de información.", size: 22 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun({ text: "Si las decisiones de diseño (historial, tipos de establecimiento, enfoque diferencial opcional, etc.) son correctas.", size: 22 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun({ text: "Si existe alguna entidad, atributo o relación adicional que deba considerarse.", size: 22 })]
      }),
      new Paragraph({
        spacing: { before: 200 },
        children: [new TextRun({ 
          text: "Cualquier observación o ajuste será incorporado antes de pasar a la etapa de implementación en PostgreSQL.", 
          size: 22,
          italics: true
        })]
      }),

      // Pie de cierre
      new Paragraph({
        spacing: { before: 400 },
        alignment: AlignmentType.CENTER,
        border: {
          top: { style: BorderStyle.SINGLE, size: 6, color: "1F4E79", space: 12 }
        },
        children: [new TextRun({ 
          text: "Documento generado para revisión – Fase II Diseño Lógico", 
          size: 18, 
          color: "666666",
          font: "Arial"
        })]
      })
    ]
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync("/home/workdir/artifacts/Modelo_ER_UGAM_Diseno_Logico.docx", buffer);
  console.log("Documento actualizado con diagrama visual: Modelo_ER_UGAM_Diseno_Logico.docx");
});
