#!/usr/bin/env bash
# One-off: move public images into folders for PR #304. Self-deleted by the
# move-public-images workflow in the same commit as the moves.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

move() {
  if [ -e "$2" ]; then echo "skip (exists): $2"; return; fi
  if [ ! -e "$1" ]; then echo "skip (missing): $1"; return; fi
  mkdir -p "$(dirname "$2")"
  git mv "$1" "$2"
}

move frontend/docs/public/advocado.webp frontend/docs/public/brand/advocado.webp
move frontend/docs/public/airwallex.webp frontend/docs/public/companies/airwallex.webp
move frontend/docs/public/amadeus.webp frontend/docs/public/companies/amadeus.webp
move frontend/docs/public/bettersg-dark.webp frontend/docs/public/companies/bettersg-dark.webp
move frontend/docs/public/bettersg-light.webp frontend/docs/public/companies/bettersg-light.webp
move frontend/docs/public/shopee.webp frontend/docs/public/companies/shopee.webp
move frontend/docs/public/sutd-dark.webp frontend/docs/public/companies/sutd-dark.webp
move frontend/docs/public/sutd-light.webp frontend/docs/public/companies/sutd-light.webp
move frontend/docs/public/workato.webp frontend/docs/public/companies/workato.webp
move frontend/docs/public/worksap.webp frontend/docs/public/companies/worksap.webp
move frontend/docs/public/aftershock.webp frontend/docs/public/gear/aftershock.webp
move frontend/docs/public/apple.webp frontend/docs/public/gear/apple.webp
move frontend/docs/public/braun-dark.webp frontend/docs/public/gear/braun-dark.webp
move frontend/docs/public/braun-light.webp frontend/docs/public/gear/braun-light.webp
move frontend/docs/public/bvlgari-dark.webp frontend/docs/public/gear/bvlgari-dark.webp
move frontend/docs/public/bvlgari-light.webp frontend/docs/public/gear/bvlgari-light.webp
move frontend/docs/public/coach-dark.webp frontend/docs/public/gear/coach-dark.webp
move frontend/docs/public/coach-light.webp frontend/docs/public/gear/coach-light.webp
move frontend/docs/public/creality.webp frontend/docs/public/gear/creality.webp
move frontend/docs/public/dreame.webp frontend/docs/public/gear/dreame.webp
move frontend/docs/public/ewelink.webp frontend/docs/public/gear/ewelink.webp
move frontend/docs/public/fellow-dark.webp frontend/docs/public/gear/fellow-dark.webp
move frontend/docs/public/fellow-light.webp frontend/docs/public/gear/fellow-light.webp
move frontend/docs/public/garmin.webp frontend/docs/public/gear/garmin.webp
move frontend/docs/public/google.webp frontend/docs/public/gear/google.webp
move frontend/docs/public/gucci-dark.webp frontend/docs/public/gear/gucci-dark.webp
move frontend/docs/public/gucci-light.webp frontend/docs/public/gear/gucci-light.webp
move frontend/docs/public/hario.webp frontend/docs/public/gear/hario.webp
move frontend/docs/public/hyperx.webp frontend/docs/public/gear/hyperx.webp
move frontend/docs/public/kindle-dark.webp frontend/docs/public/gear/kindle-dark.webp
move frontend/docs/public/kindle-light.webp frontend/docs/public/gear/kindle-light.webp
move frontend/docs/public/landyachtz.webp frontend/docs/public/gear/landyachtz.webp
move frontend/docs/public/nespresso-dark.webp frontend/docs/public/gear/nespresso-dark.webp
move frontend/docs/public/nespresso-light.webp frontend/docs/public/gear/nespresso-light.webp
move frontend/docs/public/omega.webp frontend/docs/public/gear/omega.webp
move frontend/docs/public/orient.webp frontend/docs/public/gear/orient.webp
move frontend/docs/public/polygon-dark.webp frontend/docs/public/gear/polygon-dark.webp
move frontend/docs/public/polygon-light.webp frontend/docs/public/gear/polygon-light.webp
move frontend/docs/public/porlex.webp frontend/docs/public/gear/porlex.webp
move frontend/docs/public/ue-dark.webp frontend/docs/public/gear/ue-dark.webp
move frontend/docs/public/ue-light.webp frontend/docs/public/gear/ue-light.webp
move frontend/docs/public/3d-printing.webp frontend/docs/public/projects/3d-printing.webp
move frontend/docs/public/brume.webp frontend/docs/public/projects/brume.webp
move frontend/docs/public/call-home.webp frontend/docs/public/projects/call-home.webp
move frontend/docs/public/claire.webp frontend/docs/public/projects/claire.webp
move frontend/docs/public/figma.webp frontend/docs/public/projects/figma.webp
move frontend/docs/public/frontend-markdown-renderer.webp frontend/docs/public/projects/frontend-markdown-renderer.webp
move frontend/docs/public/kiapmoolah.webp frontend/docs/public/projects/kiapmoolah.webp
move frontend/docs/public/lego.webp frontend/docs/public/projects/lego.webp
move frontend/docs/public/llm-judge.webp frontend/docs/public/projects/llm-judge.webp
move frontend/docs/public/longboard.webp frontend/docs/public/projects/longboard.webp
move frontend/docs/public/modbot.webp frontend/docs/public/projects/modbot.webp
move frontend/docs/public/paisehkias.webp frontend/docs/public/projects/paisehkias.webp
move frontend/docs/public/plate.webp frontend/docs/public/projects/plate.webp
move frontend/docs/public/quadwalker.webp frontend/docs/public/projects/quadwalker.webp
move frontend/docs/public/salamander.webp frontend/docs/public/projects/salamander.webp
move frontend/docs/public/troll-kart.webp frontend/docs/public/projects/troll-kart.webp
move frontend/docs/public/velox.webp frontend/docs/public/projects/velox.webp
move frontend/docs/public/vibe-chef-wiz.webp frontend/docs/public/projects/vibe-chef-wiz.webp
move frontend/docs/public/vitepress.webp frontend/docs/public/projects/vitepress.webp
move frontend/docs/public/wordpress.webp frontend/docs/public/projects/wordpress.webp
move frontend/docs/public/zouba.webp frontend/docs/public/projects/zouba.webp
move frontend/docs/public/wp-site-cloudflare-metrics.webp frontend/docs/public/projects/portfolio-wordpress/wp-site-cloudflare-metrics.webp
move frontend/docs/public/wp-site-homepage.gif frontend/docs/public/projects/portfolio-wordpress/wp-site-homepage.gif
move frontend/docs/public/wp-site-projects.webp frontend/docs/public/projects/portfolio-wordpress/wp-site-projects.webp
move frontend/docs/public/wp-site-resources.webp frontend/docs/public/projects/portfolio-wordpress/wp-site-resources.webp
move frontend/docs/public/dual-sponge-holder-bottom-drain.webp frontend/docs/public/projects/vulcan-fixes/dual-sponge-holder-bottom-drain.webp
move frontend/docs/public/dual-sponge-holder-clamp-top-view-1.webp frontend/docs/public/projects/vulcan-fixes/dual-sponge-holder-clamp-top-view-1.webp
move frontend/docs/public/dual-sponge-holder-clamp-top-view-2.webp frontend/docs/public/projects/vulcan-fixes/dual-sponge-holder-clamp-top-view-2.webp
move frontend/docs/public/dual-sponge-holder-isometric.webp frontend/docs/public/projects/vulcan-fixes/dual-sponge-holder-isometric.webp
move frontend/docs/public/dual-sponge-holder.webp frontend/docs/public/projects/vulcan-fixes/dual-sponge-holder.webp
move frontend/docs/public/grand-piano-music-box-broken-parts.webp frontend/docs/public/projects/vulcan-fixes/grand-piano-music-box-broken-parts.webp
move frontend/docs/public/grand-piano-music-box-isometric.webp frontend/docs/public/projects/vulcan-fixes/grand-piano-music-box-isometric.webp
move frontend/docs/public/grand-piano-music-box-missing-parts.webp frontend/docs/public/projects/vulcan-fixes/grand-piano-music-box-missing-parts.webp
move frontend/docs/public/grand-piano-music-box-replacement-printed-part.webp frontend/docs/public/projects/vulcan-fixes/grand-piano-music-box-replacement-printed-part.webp
move frontend/docs/public/grand-piano-music-box.webp frontend/docs/public/projects/vulcan-fixes/grand-piano-music-box.webp
move frontend/docs/public/angular.webp frontend/docs/public/stack/angular.webp
move frontend/docs/public/annotate.webp frontend/docs/public/stack/annotate.webp
move frontend/docs/public/chatgpt-dark.webp frontend/docs/public/stack/chatgpt-dark.webp
move frontend/docs/public/chatgpt-light.webp frontend/docs/public/stack/chatgpt-light.webp
move frontend/docs/public/claude.webp frontend/docs/public/stack/claude.webp
move frontend/docs/public/cloudflare.webp frontend/docs/public/stack/cloudflare.webp
move frontend/docs/public/confluence.webp frontend/docs/public/stack/confluence.webp
move frontend/docs/public/css-3.webp frontend/docs/public/stack/css-3.webp
move frontend/docs/public/git.webp frontend/docs/public/stack/git.webp
move frontend/docs/public/github-copilot.webp frontend/docs/public/stack/github-copilot.webp
move frontend/docs/public/github-dark.webp frontend/docs/public/stack/github-dark.webp
move frontend/docs/public/github-light.webp frontend/docs/public/stack/github-light.webp
move frontend/docs/public/gitlab.webp frontend/docs/public/stack/gitlab.webp
move frontend/docs/public/html-5.webp frontend/docs/public/stack/html-5.webp
move frontend/docs/public/jira.webp frontend/docs/public/stack/jira.webp
move frontend/docs/public/langbase-dark.webp frontend/docs/public/stack/langbase-dark.webp
move frontend/docs/public/langbase-light.webp frontend/docs/public/stack/langbase-light.webp
move frontend/docs/public/lovable.webp frontend/docs/public/stack/lovable.webp
move frontend/docs/public/miro.webp frontend/docs/public/stack/miro.webp
move frontend/docs/public/muse.webp frontend/docs/public/stack/muse.webp
move frontend/docs/public/netlify.webp frontend/docs/public/stack/netlify.webp
move frontend/docs/public/nodejs.webp frontend/docs/public/stack/nodejs.webp
move frontend/docs/public/npm.webp frontend/docs/public/stack/npm.webp
move frontend/docs/public/onshape.webp frontend/docs/public/stack/onshape.webp
move frontend/docs/public/orca-slicer.webp frontend/docs/public/stack/orca-slicer.webp
move frontend/docs/public/postman.webp frontend/docs/public/stack/postman.webp
move frontend/docs/public/resend-dark.webp frontend/docs/public/stack/resend-dark.webp
move frontend/docs/public/resend-light.webp frontend/docs/public/stack/resend-light.webp
move frontend/docs/public/snowflake.webp frontend/docs/public/stack/snowflake.webp
move frontend/docs/public/solidworks.webp frontend/docs/public/stack/solidworks.webp
move frontend/docs/public/sql.webp frontend/docs/public/stack/sql.webp
move frontend/docs/public/travis-ci.webp frontend/docs/public/stack/travis-ci.webp
move frontend/docs/public/typescript.webp frontend/docs/public/stack/typescript.webp
move frontend/docs/public/v0-dark.webp frontend/docs/public/stack/v0-dark.webp
move frontend/docs/public/v0-light.webp frontend/docs/public/stack/v0-light.webp
move frontend/docs/public/vercel-dark.webp frontend/docs/public/stack/vercel-dark.webp
move frontend/docs/public/vercel-light.webp frontend/docs/public/stack/vercel-light.webp
move frontend/docs/public/vscode.webp frontend/docs/public/stack/vscode.webp
move frontend/docs/public/_logo-originals/airwallex.webp frontend/assets/logo-originals/airwallex.webp
move frontend/docs/public/_logo-originals/amadeus.webp frontend/assets/logo-originals/amadeus.webp
move frontend/docs/public/_logo-originals/bettersg.webp frontend/assets/logo-originals/bettersg.webp
move frontend/docs/public/_logo-originals/shopee.webp frontend/assets/logo-originals/shopee.webp
move frontend/docs/public/_logo-originals/workato.webp frontend/assets/logo-originals/workato.webp
move frontend/docs/public/_logo-originals/worksap.webp frontend/assets/logo-originals/worksap.webp

git rm --ignore-unmatch frontend/docs/public/chatgpt.webp frontend/docs/public/cove-ai.webp
rmdir frontend/docs/public/_logo-originals 2>/dev/null || true
git status --short
