<template>
  	<a-result status="404" title="404" :subTitle="$t('ls.error.404')">
  	  	<template #extra><a-button type="primary" @click="toHome">{{ $t('ls.common.backHome') }}</a-button></template>
  	</a-result>
</template>

<script>
export default {
  	name: 'Exception404',
  	methods: {
  	  	toHome () {
  	  	  	this.$router.push({ path: '/backend' })
  	  	}
  	}
}
</script>
