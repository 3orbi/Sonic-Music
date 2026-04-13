import sys

file_path = "/Users/dzorienter/Desktop/MUSIC VAULT/music-vault/src/pages/Index.tsx"

with open(file_path, "r") as f:
    content = f.read()

# 1. Backgrounds
content = content.replace('bg-background min-h-screen', 'bg-[#F6F3F3] min-h-screen')
content = content.replace('bg-surface-secondary mt-12 py-12', 'bg-[#F6F3F3] mt-12 py-12')
content = content.replace('bg-surface-tertiary py-16', 'bg-[#F0EDED] py-16')

# 2. Typography
content = content.replace('text-slate-heading', 'text-[#1B1B1C]')
content = content.replace('text-slate-body', 'text-[#4D4545]')
content = content.replace('text-slate-sub', 'text-[#4D4545]')
content = content.replace('text-slate-muted', 'text-[#7F7575]')
content = content.replace('text-rose-500', 'text-[#A43073]')

# 3. Buttons & Interactions
content = content.replace('bg-secondary hover:bg-secondary/90', 'bg-[#545F73] hover:bg-[#545F73]/90')
content = content.replace('bg-secondary hover:bg-secondary', 'bg-[#545F73] hover:bg-[#545F73]')
content = content.replace('bg-rose-50 text-slate-muted hover:bg-rose-100', 'bg-[#FDF2F2] text-[#7F7575] hover:bg-[#FDF2F2]/80')
content = content.replace('hover:bg-rose-50', 'hover:bg-[#FDF2F2]')
content = content.replace('bg-rose-50', 'bg-[#FDF2F2]')

# 4. Cards & Containers
content = content.replace('className="rounded-4xl border-0 shadow-none', 'className="bg-white rounded-3xl border-0 shadow-sm')
content = content.replace('px-5 py-3 bg-surface-secondary rounded-full hover:scale-[1.02]', 'px-5 py-3 bg-white shadow-sm rounded-3xl hover:scale-[1.02]')
content = content.replace('bg-surface-tertiary text-slate-muted', 'bg-[#FDF2F2] text-[#7F7575]') # For avatar fallbacks

with open(file_path, "w") as f:
    f.write(content)
print("Theme updated successfully!")
