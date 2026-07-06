from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION_START
from docx.enum.table import WD_ALIGN_VERTICAL, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


OUT = Path(__file__).with_name("Cloud_Computing_Practical_Report.docx")


BLUE = "2E74B5"
DARK_BLUE = "1F4D78"
MUTED = "666666"
LIGHT_GRAY = "F2F4F7"
CALLOUT = "FFF2CC"
WHITE = "FFFFFF"


def set_cell_shading(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_cell_margins(cell, top=80, bottom=80, start=120, end=120):
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for m, v in {"top": top, "bottom": bottom, "start": start, "end": end}.items():
        node = tc_mar.find(qn(f"w:{m}"))
        if node is None:
            node = OxmlElement(f"w:{m}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(v))
        node.set(qn("w:type"), "dxa")


def set_table_width(table, widths):
    table.alignment = WD_TABLE_ALIGNMENT.LEFT
    table.allow_autofit = False
    tbl_pr = table._tbl.tblPr
    tbl_w = tbl_pr.find(qn("w:tblW"))
    if tbl_w is None:
        tbl_w = OxmlElement("w:tblW")
        tbl_pr.append(tbl_w)
    tbl_w.set(qn("w:type"), "dxa")
    tbl_w.set(qn("w:w"), str(sum(widths)))

    tbl_ind = tbl_pr.find(qn("w:tblInd"))
    if tbl_ind is None:
        tbl_ind = OxmlElement("w:tblInd")
        tbl_pr.append(tbl_ind)
    tbl_ind.set(qn("w:type"), "dxa")
    tbl_ind.set(qn("w:w"), "120")

    grid = table._tbl.tblGrid
    if grid is None:
        grid = OxmlElement("w:tblGrid")
        table._tbl.insert(1, grid)
    for child in list(grid):
        grid.remove(child)
    for width in widths:
        col = OxmlElement("w:gridCol")
        col.set(qn("w:w"), str(width))
        grid.append(col)

    for row in table.rows:
        for idx, width in enumerate(widths):
            cell = row.cells[idx]
            tc_pr = cell._tc.get_or_add_tcPr()
            tc_w = tc_pr.find(qn("w:tcW"))
            if tc_w is None:
                tc_w = OxmlElement("w:tcW")
                tc_pr.append(tc_w)
            tc_w.set(qn("w:type"), "dxa")
            tc_w.set(qn("w:w"), str(width))
            set_cell_margins(cell)
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER


def add_page_number(paragraph):
    paragraph.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    run = paragraph.add_run("Page ")
    fld_begin = OxmlElement("w:fldChar")
    fld_begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = "PAGE"
    fld_sep = OxmlElement("w:fldChar")
    fld_sep.set(qn("w:fldCharType"), "separate")
    text = OxmlElement("w:t")
    text.text = "1"
    fld_end = OxmlElement("w:fldChar")
    fld_end.set(qn("w:fldCharType"), "end")
    run._r.append(fld_begin)
    run._r.append(instr)
    run._r.append(fld_sep)
    run._r.append(text)
    run._r.append(fld_end)


def set_run_font(run, name="Calibri", size=None, bold=None, color=None, italic=None):
    run.font.name = name
    run._element.rPr.rFonts.set(qn("w:ascii"), name)
    run._element.rPr.rFonts.set(qn("w:hAnsi"), name)
    if size is not None:
        run.font.size = Pt(size)
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic
    if color:
        run.font.color.rgb = RGBColor.from_string(color)


def configure_styles(doc):
    styles = doc.styles
    normal = styles["Normal"]
    normal.font.name = "Calibri"
    normal._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    normal._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    normal.font.size = Pt(11)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.1

    for name, size, color, before, after in [
        ("Heading 1", 16, BLUE, 16, 8),
        ("Heading 2", 13, BLUE, 12, 6),
        ("Heading 3", 12, DARK_BLUE, 8, 4),
    ]:
        style = styles[name]
        style.font.name = "Calibri"
        style._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
        style._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = RGBColor.from_string(color)
        style.paragraph_format.space_before = Pt(before)
        style.paragraph_format.space_after = Pt(after)
        style.paragraph_format.keep_with_next = True

    code = styles.add_style("Code Block", 1)
    code.font.name = "Courier New"
    code._element.rPr.rFonts.set(qn("w:ascii"), "Courier New")
    code._element.rPr.rFonts.set(qn("w:hAnsi"), "Courier New")
    code.font.size = Pt(9)
    code.paragraph_format.left_indent = Inches(0.15)
    code.paragraph_format.right_indent = Inches(0.15)
    code.paragraph_format.space_before = Pt(3)
    code.paragraph_format.space_after = Pt(6)

    caption = styles.add_style("Figure Caption", 1)
    caption.font.name = "Calibri"
    caption._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    caption._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    caption.font.size = Pt(9)
    caption.font.italic = True
    caption.font.color.rgb = RGBColor.from_string(MUTED)
    caption.paragraph_format.space_before = Pt(2)
    caption.paragraph_format.space_after = Pt(8)


def p(doc, text="", style=None, align=None):
    para = doc.add_paragraph(style=style)
    if align:
        para.alignment = align
    if text:
        run = para.add_run(text)
        set_run_font(run)
    return para


def h1(doc, text):
    return doc.add_heading(text, level=1)


def h2(doc, text):
    return doc.add_heading(text, level=2)


def h3(doc, text):
    return doc.add_heading(text, level=3)


def bullet(doc, text):
    para = doc.add_paragraph(style="List Bullet")
    run = para.add_run(text)
    set_run_font(run)
    return para


def number(doc, text):
    para = doc.add_paragraph(style="List Number")
    run = para.add_run(text)
    set_run_font(run)
    return para


def code(doc, text):
    for line in text.strip("\n").splitlines():
        para = doc.add_paragraph(style="Code Block")
        run = para.add_run(line)
        set_run_font(run, name="Courier New", size=9)
        ppr = para._p.get_or_add_pPr()
        shd = ppr.find(qn("w:shd"))
        if shd is None:
            shd = OxmlElement("w:shd")
            ppr.append(shd)
        shd.set(qn("w:fill"), "F7F7F7")


def figure_placeholder(doc, number, text):
    table = doc.add_table(rows=1, cols=1)
    set_table_width(table, [9360])
    cell = table.cell(0, 0)
    set_cell_shading(cell, CALLOUT)
    para = cell.paragraphs[0]
    para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = para.add_run(f"FIGURE {number} PLACEHOLDER\n{text}")
    set_run_font(run, size=10, bold=True, color="7A5A00")
    cap = doc.add_paragraph(style="Figure Caption")
    cap.add_run(f"Figure {number}. {text}")


def simple_table(doc, headers, rows, widths):
    table = doc.add_table(rows=1, cols=len(headers))
    table.style = "Table Grid"
    set_table_width(table, widths)
    hdr_cells = table.rows[0].cells
    for i, header in enumerate(headers):
        set_cell_shading(hdr_cells[i], LIGHT_GRAY)
        para = hdr_cells[i].paragraphs[0]
        para.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = para.add_run(header)
        set_run_font(run, bold=True, size=10, color="000000")
    for row in rows:
        cells = table.add_row().cells
        for i, value in enumerate(row):
            para = cells[i].paragraphs[0]
            run = para.add_run(value)
            set_run_font(run, size=10)
    set_table_width(table, widths)
    p(doc)
    return table


def title_page(doc):
    title = doc.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = title.add_run("Practical Report")
    set_run_font(run, size=24, bold=True, color=BLUE)

    subtitle = doc.add_paragraph()
    subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = subtitle.add_run("Docker, Container Orchestration, and CI/CD Integration")
    set_run_font(run, size=16, bold=True, color=DARK_BLUE)

    app = doc.add_paragraph()
    app.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = app.add_run("High School Management System")
    set_run_font(run, size=14, italic=True)

    p(doc)
    p(doc)

    rows = [
        ("Course", "Cloud Computing"),
        ("Student Name", "[Insert your name]"),
        ("NIM", "[Insert your NIM]"),
        ("Class", "[Insert your class]"),
        ("Academic Year", "[Insert academic year]"),
        ("Repository", "https://github.com/Richmiz/High-School-Management-System"),
        ("Failed Pipeline", "[Insert failed GitHub Actions workflow link]"),
        ("Successful Pipeline", "[Insert successful GitHub Actions workflow link]"),
        ("Video Demonstration", "[Insert video link]"),
    ]
    simple_table(doc, ["Field", "Information"], rows, [2400, 6960])
    p(doc, "Note: Replace bracketed fields before final PDF export.", style=None).runs[0].italic = True
    doc.add_page_break()


def build_doc():
    doc = Document()
    section = doc.sections[0]
    section.page_width = Inches(8.5)
    section.page_height = Inches(11)
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.right_margin = Inches(1)
    section.header_distance = Inches(0.492)
    section.footer_distance = Inches(0.492)

    configure_styles(doc)
    footer = section.footer.paragraphs[0]
    add_page_number(footer)

    title_page(doc)

    h1(doc, "Chapter 1: Introduction")
    h2(doc, "1.1 Background")
    p(doc, "Cloud computing supports software delivery by making applications easier to package, run, and verify across different environments. In this practical assignment, three important concepts are integrated: Docker, container orchestration, and CI/CD automation.")
    p(doc, "Docker packages the application and its dependencies into an image. That image can be executed as a container, so the application can run consistently without manually recreating the runtime environment on every computer.")
    p(doc, "Container orchestration manages multiple containers as one application system. This project uses Docker Compose as a local orchestration tool to start the Next.js application and PostgreSQL database together from one configuration file.")
    p(doc, "CI/CD automation verifies the project after code changes. GitHub Actions is used to install dependencies, run an automated test, and build the Docker image whenever code is pushed to the repository.")

    h2(doc, "1.2 Objectives")
    for item in [
        "Verify Docker and Docker Compose installation on a personal computer.",
        "Build a Docker image for the High School Management System application.",
        "Run the application as a container and access it through a browser or endpoint.",
        "Use Docker Compose to manage the application and PostgreSQL services.",
        "Add an automated test as a quality gate.",
        "Create a GitHub Actions workflow for testing and Docker image building.",
        "Demonstrate a controlled failed pipeline and a corrected successful pipeline.",
    ]:
        bullet(doc, item)

    h2(doc, "1.3 Relationship Between Docker, Compose, and CI/CD")
    p(doc, "Docker answers how the application is packaged and executed. Docker Compose answers how the application and database are run together. GitHub Actions answers how the project is automatically verified after each push. Together, they represent a practical workflow from local development to automated container build.")
    figure_placeholder(doc, 1, "Insert a terminal screenshot showing docker --version, docker compose version, and docker run hello-world.")

    h1(doc, "Chapter 2: Application Description")
    h2(doc, "2.1 Application Overview")
    p(doc, "The application used for this assignment is a High School Management System. It is a web-based school administration application for managing students, teachers, parents, classes, subjects, lessons, attendance, exams, assignments, results, events, announcements, and finance records.")
    p(doc, "This application is suitable because it is a real full-stack project with a frontend, backend routes, a database layer, and a production build process. The focus of the assignment is not to create a complex new application, but to integrate an application with Docker, Docker Compose, automated testing, and CI/CD.")

    h2(doc, "2.2 Technology Stack")
    simple_table(
        doc,
        ["Layer", "Technology"],
        [
            ("Framework", "Next.js 14"),
            ("Language", "TypeScript"),
            ("Styling", "Tailwind CSS"),
            ("Database", "PostgreSQL"),
            ("ORM", "Prisma"),
            ("Authentication", "Clerk"),
            ("Containerization", "Docker"),
            ("Orchestration", "Docker Compose"),
            ("CI Pipeline", "GitHub Actions"),
        ],
        [2800, 6560],
    )

    h2(doc, "2.3 Project Structure")
    code(
        doc,
        """
High-School-Management-System/
  .github/workflows/ci.yml
  docs/
  prisma/
  public/
  src/app/
  src/components/
  src/lib/
  tests/health.test.cjs
  Dockerfile
  docker-compose.yml
  package.json
  README.md
""",
    )
    figure_placeholder(doc, 2, "Insert a screenshot of the project folder structure in VS Code or terminal.")

    h1(doc, "Chapter 3: Docker Implementation")
    h2(doc, "3.1 Docker Verification")
    p(doc, "Docker Desktop was used as the local Docker environment. The installation was verified with Docker version, Docker Compose version, and the official hello-world container.")
    code(
        doc,
        """
docker --version
docker compose version
docker run hello-world
""",
    )
    figure_placeholder(doc, 3, "Insert a screenshot of Docker and Docker Compose version output.")
    figure_placeholder(doc, 4, "Insert a screenshot of successful docker run hello-world output.")

    h2(doc, "3.2 Dockerfile Implementation")
    p(doc, "The project uses a multi-stage Dockerfile based on node:20-bookworm-slim. The Dockerfile installs dependencies, generates Prisma Client, builds the Next.js application, and prepares a production runtime image.")
    simple_table(
        doc,
        ["Dockerfile Stage", "Purpose"],
        [
            ("base", "Sets the working directory and installs OpenSSL and CA certificates required by Prisma and HTTPS requests."),
            ("deps", "Copies package files and installs Node.js dependencies using npm ci."),
            ("builder", "Copies application code, generates Prisma Client, and builds the Next.js app."),
            ("runner", "Copies the built app and production files, exposes port 3000, and starts the app."),
        ],
        [2400, 6960],
    )
    code(
        doc,
        """
docker build -t school-management-system:v1 .
docker images
""",
    )
    p(doc, "The image name is school-management-system and the version tag is v1. The dot at the end of the build command means that the current project folder is used as the Docker build context.")
    figure_placeholder(doc, 5, "Insert a screenshot of successful docker build -t school-management-system:v1 . output.")
    figure_placeholder(doc, 6, "Insert a screenshot of docker images showing school-management-system:v1.")

    h2(doc, "3.3 Running the Application Container")
    p(doc, "The application image can be run manually with docker run. Port 3000 inside the container is mapped to port 8080 on the host computer.")
    code(
        doc,
        """
docker run -d --name school_app_manual -p 8080:3000 school-management-system:v1
docker ps
curl.exe http://localhost:8080/api/health
""",
    )
    p(doc, "The expected health endpoint response is:")
    code(doc, '{"status":"healthy","service":"school-management-system"}')
    figure_placeholder(doc, 7, "Insert a screenshot of docker ps showing the running application container.")
    figure_placeholder(doc, 8, "Insert a screenshot of curl.exe http://localhost:8080/api/health returning healthy JSON.")

    h1(doc, "Chapter 4: Docker Compose Implementation")
    h2(doc, "4.1 Purpose of Docker Compose")
    p(doc, "Docker Compose was used to define and manage the application and database services in one YAML file. This represents simple local orchestration because both services can be started, inspected, logged, and stopped using Compose commands.")

    h2(doc, "4.2 Service Configuration")
    simple_table(
        doc,
        ["Service", "Container", "Image", "Port Mapping", "Purpose"],
        [
            ("app", "school_app", "school-management-system:v1", "8080:3000", "Runs the Next.js application."),
            ("postgres", "school_postgres", "postgres:15", "5433:5432", "Runs the PostgreSQL database."),
        ],
        [1200, 1700, 2500, 1700, 2260],
    )
    p(doc, "The application connects to the database using the internal Compose service name postgres. This is important because inside a Docker network, containers communicate by service name rather than localhost.")
    p(doc, "The PostgreSQL service is mapped to host port 5433 because another PostgreSQL container was already using host port 5432. Inside the Docker network, PostgreSQL still uses port 5432.")

    h2(doc, "4.3 Running With Compose")
    code(
        doc,
        """
docker compose up -d
docker compose ps
curl.exe http://localhost:8080/api/health
docker compose logs app
docker compose down
""",
    )
    p(doc, "When docker compose up -d was executed, Compose created the project network, created the PostgreSQL volume, started the database, waited for the database health check, and then started the application. The app logs showed that Prisma migrations were applied successfully before the Next.js server started.")
    figure_placeholder(doc, 9, "Insert a screenshot of docker compose up -d showing services created and started.")
    figure_placeholder(doc, 10, "Insert a screenshot of docker compose ps showing school_app and school_postgres running.")
    figure_placeholder(doc, 11, "Insert a screenshot of docker compose logs app showing migrations applied and Next.js ready.")

    h1(doc, "Chapter 5: CI/CD Implementation")
    h2(doc, "5.1 Automated Testing")
    p(doc, "An automated test was added as the project quality gate. The test is located in tests/health.test.cjs and checks the health status used by the /api/health endpoint.")
    code(doc, "npm test")
    p(doc, "The test script in package.json uses the built-in Node.js test runner:")
    code(doc, '"test": "node --test tests/**/*.test.cjs"')
    figure_placeholder(doc, 12, "Insert a screenshot of npm test showing one passing test.")

    h2(doc, "5.2 GitHub Actions Workflow")
    p(doc, "The CI workflow is stored at .github/workflows/ci.yml. It runs on push and pull request events to the main branch. The workflow checks out the source code, sets up Node.js 20, installs dependencies, runs the automated test, and builds the Docker image.")
    simple_table(
        doc,
        ["Workflow Step", "Command or Action", "Purpose"],
        [
            ("Checkout", "actions/checkout@v4", "Gets the repository source code."),
            ("Set up Node.js", "actions/setup-node@v4", "Uses Node.js 20 and npm cache."),
            ("Install dependencies", "npm ci", "Installs packages from the lockfile."),
            ("Run tests", "npm test", "Runs the automated health check test."),
            ("Build image", "docker build", "Verifies that the Docker image can be built."),
        ],
        [1900, 3000, 4460],
    )
    figure_placeholder(doc, 13, "Insert a screenshot of the GitHub Actions workflow file in the repository.")

    h2(doc, "5.3 Failed and Successful Pipeline Simulation")
    p(doc, "To prove that the pipeline works as a quality gate, one controlled failure should be created by intentionally changing the automated test expectation to an incorrect value. After this change is pushed, GitHub Actions should fail during the test step.")
    code(doc, 'assert.equal(healthStatus.status, "broken");')
    p(doc, "After saving the failed workflow link, the test should be restored to the correct value and pushed again. The next workflow run should pass.")
    code(doc, 'assert.equal(healthStatus.status, "healthy");')
    p(doc, "A separate GitHub account billing failure was observed during testing. That error prevented the job from starting and should not be used as the controlled pipeline-failure evidence. The required evidence should come from an actual test failure and a later successful test/build run.")
    figure_placeholder(doc, 14, "Insert a screenshot of the intentionally failed GitHub Actions run showing the failing test step.")
    figure_placeholder(doc, 15, "Insert a screenshot of the successful GitHub Actions run after fixing the test.")

    h1(doc, "Chapter 6: Conclusion")
    h2(doc, "6.1 Results")
    p(doc, "The High School Management System was successfully adapted into a Docker-based practical project. A Docker image was built for the Next.js application, Docker Compose was configured to run the application with PostgreSQL, an automated health check test was added, and GitHub Actions was configured to run tests and build the Docker image.")
    p(doc, "The local endpoint http://localhost:8080/api/health returned a healthy JSON response, confirming that the application container was reachable through the mapped port.")

    h2(doc, "6.2 Problems and Solutions")
    simple_table(
        doc,
        ["Problem", "Cause", "Solution"],
        [
            ("localhost:8080 could not connect", "Compose services were not running", "Started services with docker compose up -d."),
            ("PostgreSQL port conflict", "Another local container used host port 5432", "Mapped PostgreSQL to host port 5433."),
            ("npm peer dependency conflict", "date-fns and react-day-picker peer versions", "Added .npmrc with legacy-peer-deps=true."),
            ("Docker build needed runtime values", "Next.js and Prisma expected environment variables", "Added safe placeholder build-time values."),
            ("Health endpoint hit auth middleware", "Clerk middleware intercepted /api/health", "Excluded /api/health from middleware."),
            ("GitHub Actions did not start", "GitHub account billing lock", "Resolve GitHub billing and rerun jobs."),
        ],
        [2450, 3300, 3610],
    )

    h2(doc, "6.3 Benefits")
    for item in [
        "Docker makes the application runtime reproducible.",
        "Docker Compose starts the application and database together using one command.",
        "Automated tests provide an early warning when behavior breaks.",
        "GitHub Actions provides a visible testing and build history for the repository.",
        "The project is easier to demonstrate because the main commands are repeatable.",
    ]:
        bullet(doc, item)

    h2(doc, "6.4 Final Statement")
    p(doc, "This practical assignment demonstrates how a local application can be packaged with Docker, orchestrated with Docker Compose, and verified with GitHub Actions. The project connects the concepts of containerization, local orchestration, and CI/CD into one complete cloud computing workflow.")

    h1(doc, "Appendix: Submission Checklist")
    simple_table(
        doc,
        ["Required Item", "Status / Link"],
        [
            ("GitHub repository", "https://github.com/Richmiz/High-School-Management-System"),
            ("Failed pipeline link", "[Insert failed workflow link]"),
            ("Successful pipeline link", "[Insert successful workflow link]"),
            ("Video demonstration", "[Insert video link]"),
            ("Report file", "NIM_Name_TugasPraktikumCloud.pdf"),
        ],
        [3200, 6160],
    )

    h2(doc, "Image Checklist")
    for item in [
        "Figure 1: Docker version, Compose version, and hello-world verification.",
        "Figure 2: Project folder structure.",
        "Figure 3: Docker and Compose version output.",
        "Figure 4: hello-world container output.",
        "Figure 5: Docker build output.",
        "Figure 6: docker images output.",
        "Figure 7: docker ps output.",
        "Figure 8: Health endpoint curl output.",
        "Figure 9: docker compose up -d output.",
        "Figure 10: docker compose ps output.",
        "Figure 11: docker compose logs app output.",
        "Figure 12: npm test output.",
        "Figure 13: GitHub Actions workflow file.",
        "Figure 14: Failed GitHub Actions pipeline.",
        "Figure 15: Successful GitHub Actions pipeline.",
    ]:
        bullet(doc, item)

    doc.save(OUT)


if __name__ == "__main__":
    build_doc()
    print(OUT)
