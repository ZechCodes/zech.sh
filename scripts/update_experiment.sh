#!/usr/bin/env bash
# Rebuild an experiment from its source repo and replace the copy served here.
#
#   scripts/update_experiment.sh madame-needle ../madame-needle
#
# The source must build with `npm run build` into dist/<slug>. The commit it
# was built from is recorded in experiments/<slug>.commit.
set -euo pipefail

slug=${1:?usage: update_experiment.sh <slug> <source checkout>}
source_dir=$(cd "${2:?usage: update_experiment.sh <slug> <source checkout>}" && pwd)
experiments_dir=$(cd "$(dirname "$0")/../experiments" && pwd)

[[ $slug =~ ^[a-z0-9-]+$ ]] || { echo "Bad slug: $slug" >&2; exit 1; }
if [[ -n $(git -C "$source_dir" status --porcelain) ]]; then
  echo "$source_dir has uncommitted changes, so no commit describes this build." >&2
  exit 1
fi

(cd "$source_dir" && npm run build)
built="$source_dir/dist/$slug"
[[ -f $built/index.html ]] || { echo "The build left no $built/index.html" >&2; exit 1; }

rm -rf "${experiments_dir:?}/$slug"
cp -r "$built" "$experiments_dir/$slug"
git -C "$source_dir" rev-parse HEAD > "$experiments_dir/$slug.commit"
echo "Updated experiments/$slug from $(cat "$experiments_dir/$slug.commit")"
