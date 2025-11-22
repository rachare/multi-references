# Publishing Guide: Multi-References View

This guide will help you submit your extension to GitHub and publish it to the Visual Studio Code Marketplace.

## 1. GitHub Repository Setup

### Step 1: Create a GitHub Repository
1. Go to [GitHub](https://github.com) and sign in
2. Click the "+" icon in the top-right corner and select "New repository"
3. Enter repository name: `multi-references`
4. Add description: "VS Code extension providing independent views for References, Implementations, and Call Hierarchy"
5. Choose visibility (Public is recommended for extensions)
6. Check "Add a README file" (we already have one, but this initializes git)
7. Click "Create repository"

### Step 2: Initialize Git Locally
```bash
# Navigate to your project directory
cd c:/Dropbox/VSCODE/references_view/vscode/extensions/references-view/multi-references

# Initialize git
git init

# Add remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/multi-references.git

# Add all files to staging
git add .

# Commit changes
git commit -m "Initial commit - Multi-References View v0.1.0"
```

### Step 3: Push to GitHub
```bash
# Push to GitHub
git push -u origin main
```

### Step 4: Create a Release (Optional but Recommended)
1. Go to your GitHub repository
2. Click "Releases" > "Draft a new release"
3. Tag version: `v0.1.0`
4. Release title: `Multi-References View v0.1.0`
5. Description: Copy content from CHANGELOG.md
6. Click "Publish release"

## 2. Publishing to VS Code Marketplace

### Step 1: Install vsce
```bash
npm install -g @vscode/vsce
```

### Step 2: Create a Publisher Account
1. Go to [Visual Studio Marketplace Publisher Portal](https://marketplace.visualstudio.com/manage)
2. Sign in with your Microsoft account
3. Click "Create publisher"
4. Enter publisher name (e.g., "rreddyt")
5. Enter publisher display name (e.g., "Raj Reddy")
6. Click "Create"

### Step 3: Create a Personal Access Token
1. Go to [Azure DevOps Personal Access Tokens](https://dev.azure.com/YOUR_ACCOUNT/_usersSettings/tokens)
2. Click "New Token"
3. Name: `vsce-publish`
4. Organization: `All accessible organizations`
5. Scopes: Check "Marketplace (Manage)"
6. Click "Create"
7. Copy the token (you won't see it again)

### Step 4: Login to vsce
```bash
vsce login rreddyt
# When prompted, enter the personal access token from Step 3
```

### Step 5: Verify package.json
Ensure your package.json has all required fields:
- `name` - Unique extension identifier (already set)
- `displayName` - User-friendly name (already set)
- `description` - Brief description (already set)
- `version` - Semantic version (already set to 0.1.0)
- `publisher` - Your publisher name (already set to rreddyt)
- `repository` - GitHub repository URL (add this if missing)
- `categories` - Add "Other" or relevant categories

Add repository information to package.json:
```json
"repository": {
  "type": "git",
  "url": "https://github.com/YOUR_USERNAME/multi-references.git"
},
"categories": ["Other"]
```

### Step 6: Package the Extension
```bash
vsce package
# This creates a .vsix file (e.g., multi-references-0.1.0.vsix)
```

### Step 7: Publish to Marketplace
```bash
vsce publish
# This publishes the current version from package.json
```

### Alternative: Publish Specific Version
```bash
vsce publish 0.1.0
```

## 3. Post-Publishing Steps

### Update Documentation
1. Update README.md with installation instructions:
   ```markdown
   ## Installation
   
   1. Open VS Code
   2. Go to Extensions view (Ctrl+Shift+X)
   3. Search for "Multi-References View"
   4. Click "Install"
   ```

### Version Management
- Increment version in package.json before publishing updates:
  ```bash
  npm version patch    # 0.1.0 → 0.1.1
  npm version minor    # 0.1.0 → 0.2.0
  npm version major    # 0.1.0 → 1.0.0
  ```

### Update CHANGELOG.md
- Always update CHANGELOG.md with changes before publishing new versions

## Troubleshooting

### Common Issues
- **"Command not found" errors**: Ensure Node.js and npm are installed
- **Authentication errors**: Verify your personal access token has "Marketplace (Manage)" scope
- **Validation errors**: Run `vsce validate` before publishing
- **Missing fields**: Ensure package.json has all required fields

### Useful Commands
```bash
# Validate your extension manifest
vsce validate

# List all extensions you've published
vsce list

# View extension details
vsce show rreddyt.multi-references
```

## Best Practices

1. **Semantic Versioning**: Follow [SemVer](https://semver.org/) for version numbers
2. **Changelog**: Maintain a detailed CHANGELOG.md
3. **GitHub Integration**: Link your GitHub repository in package.json
4. **Icons**: Consider adding custom icons for better marketplace presence
5. **Documentation**: Keep README.md comprehensive and up-to-date
6. **Testing**: Test your extension thoroughly before publishing

## Next Steps

1. Submit your extension to GitHub
2. Publish to VS Code Marketplace
3. Share your extension with the community!
4. Monitor feedback and plan for future updates
