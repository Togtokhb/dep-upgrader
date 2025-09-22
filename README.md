# Dependency Upgrader

An intelligent tool that scans your project files for outdated dependencies and generates automated upgrade scripts with AI-powered changelogs.

## Features

- **Multi-framework support**: JavaScript/Node.js, Python, Java, PHP, Ruby, Go
- **Automated scanning**: Detects outdated dependencies across different package managers
- **AI-generated changelogs**: Uses OpenAI to create detailed upgrade summaries
- **Update scripts**: Generates ready-to-run upgrade commands
- **Web interface**: Clean, modern UI for easy dependency management

## Getting Started

1. **Clone and install**:
```bash
git clone <repository-url>
cd dep-upgrader
npm install
```

2. **Set up environment**:
```bash
cp .env.example .env
# Add your OpenAI API key to .env
```

3. **Run the development server**:
```bash
npm run dev
```

4. **Open [http://localhost:3000](http://localhost:3000)** to start scanning your dependencies.

## Usage

1. Upload or paste your dependency file (package.json, requirements.txt, pom.xml, etc.)
2. The tool automatically detects your framework and scans for outdated packages
3. Review the generated changelog and update script
4. Run the provided commands to upgrade your dependencies

## Supported Files

- **JavaScript**: package.json, package-lock.json, yarn.lock
- **Python**: requirements.txt, Pipfile, pyproject.toml
- **Java**: pom.xml, build.gradle
- **PHP**: composer.json
- **Ruby**: Gemfile, Gemfile.lock
- **Go**: go.mod, go.sum

## Environment Variables

```bash
OPENAI_API_KEY=your_openai_api_key_here
NODE_ENV=development
NEXT_PUBLIC_APP_NAME=Dependency Upgrader
```

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript
- **Styling**: Tailwind CSS
- **AI**: OpenAI API for changelog generation
- **Deployment**: Vercel-ready