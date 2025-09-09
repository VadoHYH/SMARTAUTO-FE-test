<template>
  <a
    :href="repo.html_url"
    target="_blank"
    rel="noopener noreferrer"
    class="group block bg-white rounded-xl p-6 border border-gray-200/60 hover:border-gray-300 hover:shadow-sm transition-all duration-200"
  >
    <!-- Header -->
    <div class="flex items-start justify-between mb-3">
      <h3 class="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
        {{ repo.name }}
      </h3>
      <div class="flex items-center gap-3 text-xs text-gray-500">
        <span v-if="repo.language" class="px-2 py-1 bg-gray-100 rounded-full">
          {{ repo.language }}
        </span>
      </div>
    </div>
    
    <!-- Description -->
    <p class="text-gray-600 text-sm leading-relaxed mb-4">
      {{ repo.description || "沒有描述" }}
    </p>
    
    <!-- Footer -->
    <div class="flex items-center justify-between text-xs text-gray-500">
      <span>{{ formatDate(repo.updated_at) }}</span>
      <span class="opacity-0 group-hover:opacity-100 text-blue-600 font-medium transition-all">
        查看專案 →
      </span>
    </div>
  </a>
</template>

<script setup lang="ts">
import type { Repo } from "../api/github";

defineProps<{
  repo: Repo;
}>();

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('zh-TW');
}
</script>