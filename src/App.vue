<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="sticky top-0 bg-white/95 backdrop-blur-sm border-b border-gray-200 z-10">
      <div class="max-w-4xl mx-auto px-6 py-8">
        <div class="text-center mb-8">
          <h1 class="text-4xl font-thin text-gray-900 mb-3">GitHub Explorer</h1>
          <p class="text-gray-500 font-light">
            探索 <span class="font-medium text-gray-800">{{ username }}</span> 的開源專案
          </p>
        </div>

        <!-- 搜尋區塊 -->
        <div class="flex justify-center mb-6">
          <div class="relative w-full max-w-lg">
            <input
              v-model="inputName"
              placeholder="輸入 GitHub 使用者名稱"
              class="w-full pl-6 pr-24 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:bg-white focus:border-gray-400 transition-all text-gray-800 placeholder-gray-400"
              @keyup.enter="applyUser"
            />
            <button
              @click="applyUser"
              class="absolute right-2 top-2 bottom-2 px-6 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors font-medium"
            >
              搜尋
            </button>
          </div>
        </div>

        <!-- 快捷按鈕 -->
        <div class="flex flex-wrap justify-center gap-3">
          <button
            v-for="u in quickUsers"
            :key="u"
            @click="selectUser(u)"
            class="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-full hover:bg-gray-900 hover:text-white hover:border-gray-900 transition-all"
          >
            {{ u }}
          </button>
          <button
            @click="resetAll"
            class="px-4 py-2 text-sm font-medium text-gray-400 bg-gray-100 border border-gray-200 rounded-full hover:bg-gray-200 hover:text-gray-600 transition-all"
          >
            重置
          </button>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-4xl mx-auto px-6 py-8">
      <!-- 載入狀態 -->
      <div v-if="loading && repos.length === 0" class="flex justify-center py-16">
        <div class="flex flex-col items-center gap-4">
          <div class="w-8 h-8 border-2 border-gray-300 border-t-gray-900 rounded-full animate-spin"></div>
          <p class="text-gray-500 font-light">載入中...</p>
        </div>
      </div>

      <!-- Repos Grid -->
      <div v-else class="space-y-4">
        <RepoCard v-for="r in repos" :key="r.id" :repo="r" />
      </div>

      <!-- Footer -->
      <div class="mt-16 text-center">
        <div v-if="loading && repos.length > 0" class="py-8">
          <div class="w-6 h-6 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin mx-auto mb-3"></div>
          <p class="text-gray-500 text-sm font-light">載入更多...</p>
        </div>
        <div v-else-if="done && repos.length > 0" class="py-8">
          <p class="text-gray-400 text-sm font-light">已載入所有專案</p>
        </div>
        <div v-else-if="repos.length === 0 && !loading" class="py-8">
          <p class="text-gray-400 text-sm font-light">沒有找到任何專案</p>
        </div>
        <div ref="sentinel" v-show="!done" class="h-px"></div>
        <div v-if="error" class="mt-6 p-4 bg-gray-100 border-l-4 border-gray-400 rounded text-gray-700">
          {{ error }}
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from "vue";
import type { Repo } from "./api/github";
import { fetchRepos } from "./api/github";
import RepoCard from "./components/RepoCard.vue";

const username = ref("vuejs");
const inputName = ref(username.value);

const repos = ref<Repo[]>([]);
const page = ref(1);
const perPage = 10;
const loading = ref(false);
const done = ref(false);
const error = ref("");
const sentinel = ref<HTMLElement | null>(null);

let observer: IntersectionObserver | null = null;

const quickUsers = ["vuejs", "facebook", "microsoft", "vercel", "vadoHYH"];

async function loadMore() {
  if (loading.value || done.value) return;
  loading.value = true;
  error.value = "";

  try {
    const data = await fetchRepos({
      username: username.value,
      page: page.value,
      perPage,
    });

    if (data.length === 0) {
      done.value = true;
    } else {
      repos.value.push(...data);
      page.value += 1;
      if (data.length < perPage) done.value = true;
    }
  } catch (e) {
    if (e instanceof Error) {
      error.value = e.message;
    } else {
      error.value = String(e);
    }
  } finally {
    loading.value = false;
  }
}

function resetData() {
  repos.value = []
  page.value = 1
  done.value = false
  error.value = ""
}

function resetAll() {
 repos.value = []
  page.value = 1
  done.value = false
  error.value = ""
  inputName.value = ""
  username.value = ""
}

function applyUser() {
  if (!inputName.value) return;
  username.value = inputName.value.trim();
  resetData();
  loadMore();
}

function selectUser(user: string) {
  username.value = user;
  inputName.value = user;
  resetData();
  loadMore();
}

onMounted(() => {
  observer = new IntersectionObserver((entries) => {
    const entry = entries[0];
    if (entry && entry.isIntersecting) {
      loadMore();
    }
  });
  if (sentinel.value) observer.observe(sentinel.value);

  loadMore();
});

onBeforeUnmount(() => {
  if (observer) observer.disconnect();
});
</script>