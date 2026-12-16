<script lang="ts" setup>
import { ref } from 'vue'

import Pagination from '../components/Pagination.vue'
import { getPosts } from '../hooks'

const props = defineProps({
  page: {
    type: Number,
    required: true,
  },
})

const posts = ref(getPosts())
</script>

<template>
  <Pagination baseUrl="/blog/posts" :posts="posts" :page="props.page" />
</template>
