<template>
  	<a-result status="500" title="500" :subTitle="$t('ls.error.500')">
  	  	<template #extra><a-button type="primary" @click="toHome">{{ $t('ls.common.backHome') }}</a-button></template>
  	</a-result>
</template>

<script>
export default {
  	name: 'Exception500',
  	methods: {
  	  	toHome () {
  	  	  	this.$router.push({ path: '/backend' })
  	  	}
  	}
}
</script>
