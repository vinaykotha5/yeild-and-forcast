import glob
import re
import os

files = glob.glob('d:/vs code/yeild and forecast/frontend/src/components/*.js')
for f in files:
    if os.path.basename(f) in ['Navigation.js', 'App.js', 'Login.js', 'Signup.js', 'ErrorBoundary.js', 'ToastContext.js', 'NotFound.js']:
        continue
        
    with open(f, 'r', encoding='utf-8') as file:
        content = file.read()
    
    # Remove import
    content = re.sub(r"import Navigation from '\./Navigation';\n?", "", content)
    
    # Remove component usage with various prop combinations
    content = re.sub(r"[ \t]*<Navigation\s+user=\{user\}\s+onLogout=\{[\w]+\}\s*/>\n?", "", content)
    content = re.sub(r"[ \t]*<Navigation\s+user=\{user\}\s*/>\n?", "", content)
    
    with open(f, 'w', encoding='utf-8') as file:
        file.write(content)

print("Navigation refactored out of page components.")
