#!/usr/bin/env bash
# Sets the repository description, homepage and topics (needs: gh auth login)
set -euo pipefail
REPO="ravahdati/image-enhancement-toolkit"
gh repo edit "$REPO" \
  --description "Prompts & Claude skills to enhance, upscale and restore images · پرامپت و اسکیل برای بهبود کیفیت تصاویر (fa/en)" \
  --homepage "https://ravahdati.github.io/image-enhancement-toolkit/"
for t in image-enhancement image-upscaling super-resolution photo-restoration image-processing \
         ai-prompts prompt-engineering prompt-library claude-skills agent-skills claude \
         generative-ai stable-diffusion midjourney bilingual persian farsi python opencv github-pages; do
  gh repo edit "$REPO" --add-topic "$t"
done
echo "Done."
